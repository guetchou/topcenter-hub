const express = require('express');
const Joi = require('joi');
const rateLimit = require('express-rate-limit');
const auth = require('../middleware/auth');
const requireAdmin = require('../middleware/requireAdmin');
const { calculateQuote, rates } = require('../utils/quote');
const { getConnection } = require('../db/connection');

const router = express.Router();
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, max: 10, standardHeaders: true, legacyHeaders: false,
  message: { message: 'Trop de messages. Réessayez dans quelques minutes.' },
});
const messageSchema = Joi.object({
  request_key: Joi.string().guid({ version: ['uuidv4'] }).required(),
  full_name: Joi.string().trim().max(150).required(),
  email: Joi.string().trim().max(254).email({ tlds: { allow: false } }).required(),
  subject: Joi.string().trim().max(200).required(),
  message: Joi.string().trim().max(5000).required(),
}).required();

const quoteOptions = {
  service: Joi.string().valid(...Object.keys(rates)).required(),
  agentCount: Joi.number().integer().min(1).max(50).required(),
  hours: Joi.number().integer().min(10).max(168).required(),
  additionalServices: Joi.boolean().required(),
  additionalLanguages: Joi.boolean().required(),
  crm: Joi.boolean().required(),
  priority: Joi.string().valid('standard', 'premium', 'enterprise').required(),
};
const estimateSchema = Joi.object(quoteOptions).required();
const quoteRequestSchema = Joi.object({
  ...quoteOptions,
  request_key: messageSchema.extract('request_key'),
  full_name: messageSchema.extract('full_name'),
  email: messageSchema.extract('email'),
  phone: Joi.string().trim().min(5).max(50).required(),
  company: Joi.string().trim().max(150).allow('').required(),
}).required();
const euros = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });
const format = cents => euros.format(cents / 100);

async function saveMessage({ request_key, full_name, email, subject, message }) {
  await getConnection().execute(
    `INSERT INTO contact_requests (request_key, full_name, email, subject, message)
     VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE request_key = contact_requests.request_key`,
    [request_key, full_name, email, subject, message]
  );
}

router.post('/', limiter, async (req, res, next) => {
  const { value, error } = messageSchema.validate(req.body);
  if (error) return res.status(400).json({ message: 'Vérifiez les champs du formulaire.' });
  try {
    await saveMessage(value);
    return res.status(201).json({ message: 'Message reçu.' });
  } catch (error) {
    return next(error);
  }
});

router.post('/quote/estimate', (req, res) => {
  const { value, error } = estimateSchema.validate(req.body, { convert: false });
  if (error) return res.status(400).json({ message: 'Vérifiez les paramètres du devis.' });
  return res.json(calculateQuote(value));
});

router.post('/quote', limiter, async (req, res, next) => {
  const { value, error } = quoteRequestSchema.validate(req.body);
  if (error) return res.status(400).json({ message: 'Vérifiez les champs de la demande de devis.' });
  const estimate = calculateQuote(value);
  const service = rates[value.service].label;
  const message = [
    'Service : ' + service, 'Téléphone : ' + value.phone, 'Entreprise : ' + (value.company || 'Non renseignée'),
    'Agents : ' + value.agentCount, 'Heures par semaine et par agent : ' + value.hours,
    'Priorité : ' + value.priority, 'Base mensuelle : ' + format(estimate.basePrice),
    'Services additionnels par mois : ' + format(estimate.additionalServices),
    'Support multilingue par mois : ' + format(estimate.additionalLanguages),
    'Support prioritaire par mois : ' + format(estimate.prioritySupport),
    'Intégration CRM ponctuelle : ' + format(estimate.crmIntegration),
    'Total mensuel HT : ' + format(estimate.monthlyTotal),
    'Premier mois HT : ' + format(estimate.firstMonthTotal),
  ].join('\n');
  try {
    await saveMessage({ ...value, subject: 'Demande de devis : ' + service, message });
    return res.status(201).json({ message: 'Demande reçue.', estimate });
  } catch (error) {
    return next(error);
  }
});

router.get('/inbox', auth, requireAdmin, async (req, res, next) => {
  const { before } = req.query;
  if (before !== undefined && (typeof before !== 'string' || !/^[1-9]\d{0,19}$/.test(before))) {
    return res.status(400).json({ message: 'Page invalide.' });
  }
  try {
    const filter = before ? 'WHERE id < CAST(? AS UNSIGNED)' : '';
    const [rows] = await getConnection().execute(
      `SELECT CAST(id AS CHAR) id, full_name, email, subject, message, created_at
       FROM contact_requests ${filter} ORDER BY contact_requests.id DESC LIMIT 26`, before ? [before] : []
    );
    return res.json({ messages: rows.slice(0, 25), nextBefore: rows.length > 25 ? rows[24].id : null });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
