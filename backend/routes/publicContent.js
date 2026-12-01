const express = require('express');
const Joi = require('joi');
const auth = require('../middleware/auth');
const requireAdmin = require('../middleware/requireAdmin');
const { getConnection } = require('../db/connection');
const menus = require('../content/menus.json');
const pages = require('../content/pages.json');
const news = require('../content/news.json');

const router = express.Router();
const defaults = new Map([
  ['menus', menus], ['news', news],
  ...Object.entries(pages).map(([key, page]) => ['page:' + key, page]),
]);

const text = Joi.string().max(20000).required();
const menuItem = Joi.object({
  title: Joi.string().max(150).required(),
  path: Joi.string().pattern(/^\/(?![\/\\])[^\\\s]*$/).max(350).required(),
  children: Joi.array().items(Joi.link('#menuItem')).max(30),
}).id('menuItem');
const menu = Joi.array().items(menuItem).max(30).required();
const article = Joi.object({
  id: Joi.string().pattern(/^[a-z0-9-]+$/).max(100).required(),
  slug: Joi.string().pattern(/^[a-z0-9-]+$/).max(150).required(),
  title: Joi.string().max(250).required(),
  category: Joi.string().max(100).required(),
  content: text,
  excerpt: Joi.string().max(1500).allow(null, '').required(),
  status: Joi.string().valid('draft', 'published').required(),
  featured_image_url: Joi.string().max(500).pattern(/^\/(?![\/\\])[^\\\s]*$/).allow(null).required(),
  author_id: Joi.string().max(100).required(),
  created_at: Joi.string().isoDate().required(),
  updated_at: Joi.string().isoDate().required(),
  published_at: Joi.when('status', {
    is: 'published', then: Joi.string().isoDate().required(),
    otherwise: Joi.string().isoDate().allow(null).required(),
  }),
});

function pageSchema(example) {
  if (Array.isArray(example)) return Joi.array().items(pageSchema(example[0])).max(100).required();
  if (typeof example === 'object') {
    return Joi.object(Object.fromEntries(Object.entries(example).map(([key, value]) => [key, pageSchema(value)]))).required();
  }
  return text;
}

const rules = new Map([
  ['menus', Joi.object({ primaryMenuItems: menu, footerMenuItems: menu })],
  ['news', Joi.array().items(article).max(300).unique('id').unique('slug')],
  ...Object.entries(pages).map(([key, page]) => ['page:' + key, pageSchema(page)]),
]);

async function readEntry(key) {
  const [[entry]] = await getConnection().execute(
    'SELECT payload, revision FROM public_content WHERE content_key = ?', [key]
  );
  if (!entry) return { data: defaults.get(key), revision: 0 };
  return { data: typeof entry.payload === 'string' ? JSON.parse(entry.payload) : entry.payload, revision: entry.revision };
}

async function currentArticles() {
  const { data } = await readEntry('news');
  return data.filter(item => item.status === 'published')
    .sort((a, b) => b.published_at.localeCompare(a.published_at));
}

router.get('/menus', async (req, res, next) => {
  try { return res.json((await readEntry('menus')).data); } catch (error) { return next(error); }
});

router.get('/pages/:key', async (req, res, next) => {
  const key = 'page:' + req.params.key;
  if (!defaults.has(key)) return res.status(404).json({ message: 'Page non trouvée.' });
  try {
    const { data: page } = await readEntry(key);
    return res.json({
      id: req.params.key, page_key: req.params.key, title: page.title, description: page.description,
      content: page.content, meta_tags: { title: page.title, description: page.description }, is_active: true,
    });
  } catch (error) { return next(error); }
});

router.get('/news', async (req, res, next) => {
  try { return res.json(await currentArticles()); } catch (error) { return next(error); }
});

router.get('/news/:id', async (req, res, next) => {
  try {
    const item = (await currentArticles()).find(entry => entry.id === req.params.id || entry.slug === req.params.id);
    return item ? res.json(item) : res.status(404).json({ message: 'Article non trouvé.' });
  } catch (error) { return next(error); }
});

router.get('/admin', auth, requireAdmin, (req, res) => res.json([...defaults.keys()]));

router.get('/admin/:key', auth, requireAdmin, async (req, res, next) => {
  if (!defaults.has(req.params.key)) return res.status(404).json({ message: 'Contenu non trouvé.' });
  try { return res.json(await readEntry(req.params.key)); } catch (error) { return next(error); }
});

router.put('/admin/:key', auth, requireAdmin, async (req, res, next) => {
  const { key } = req.params;
  const rule = rules.get(key);
  if (!rule) return res.status(404).json({ message: 'Contenu non trouvé.' });
  const { revision, data } = req.body ?? {};
  if (!Number.isSafeInteger(revision) || revision < 0 || data === undefined) {
    return res.status(400).json({ message: 'Révision ou contenu invalide.' });
  }
  const result = rule.validate(data);
  if (result.error) return res.status(400).json({ message: result.error.message });
  const payload = JSON.stringify(result.value);
  if (Buffer.byteLength(payload) > 500000) return res.status(413).json({ message: 'Contenu trop volumineux.' });
  try {
    const pool = getConnection();
    if (revision === 0) {
      await pool.execute('INSERT INTO public_content (content_key, payload) VALUES (?, ?)', [key, payload]);
    } else {
      const [write] = await pool.execute(
        'UPDATE public_content SET payload = ?, revision = revision + 1 WHERE content_key = ? AND revision = ?',
        [payload, key, revision]
      );
      if (!write.affectedRows) return res.status(409).json({ message: 'Contenu modifié ailleurs. Rechargez la page.' });
    }
    return res.json({ data: result.value, revision: revision + 1 });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Contenu modifié ailleurs. Rechargez la page.' });
    return next(error);
  }
});

module.exports = router;
