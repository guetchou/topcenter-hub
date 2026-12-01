
const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { getConnection } = require('../db/connection');
const logger = require('../utils/logger');

const auth = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiter');

const publicUser = ({ id, email, full_name, role }) => ({ id, email, fullName: full_name, role });

router.post('/register', authLimiter, async (req, res, next) => {
  const { email, password, fullName } = req.body ?? {};
  if (typeof email !== 'string' || email.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      typeof fullName !== 'string' || !fullName.trim() || fullName.length > 255 ||
      typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ message: 'Nom, adresse e-mail ou mot de passe invalide.' });
  }
  try {
    const hash = await bcrypt.hash(password, 10);
    await getConnection().execute(
      'INSERT INTO users (email, password, full_name) VALUES (?, ?, ?)',
      [email.trim().toLowerCase(), hash, fullName.trim()]
    );
    return res.status(201).json({ message: 'Compte créé.' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Cette adresse est déjà utilisée.' });
    }
    return next(error);
  }
});

router.post('/login', authLimiter, async (req, res, next) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string' || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ message: 'Identifiants invalides.' });
  }
  try {
    const [[user]] = await getConnection().execute(
      'SELECT id, email, full_name, role, password FROM users WHERE email = ?', [email.trim().toLowerCase()]
    );
    if (!user || !await bcrypt.compare(password, user.password)) {
      return res.status(401).json({ message: 'Identifiants invalides.' });
    }
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET, {
      algorithm: 'HS256', expiresIn: '1d'
    });
    return res.json({ token, user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
});

router.get('/session', auth, async (req, res, next) => {
  try {
    const [[user]] = await getConnection().execute(
      'SELECT id, email, full_name, role FROM users WHERE id = ?', [req.user.id]
    );
    return user ? res.json({ user: publicUser(user) }) : res.status(401).json({ message: 'Session expirée.' });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
