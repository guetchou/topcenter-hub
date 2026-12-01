const express = require('express');
const auth = require('../middleware/auth');
const { getConnection } = require('../db/connection');

const router = express.Router();
const localClock = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Africa/Brazzaville', dateStyle: 'short', timeStyle: 'short',
});
const minutes = time => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
router.use(auth);

router.get('/services', async (req, res, next) => {
  try {
    const [rows] = await getConnection().query(
      'SELECT id, name, duration FROM services WHERE active = TRUE ORDER BY name'
    );
    return res.json(rows);
  } catch (error) {
    return next(error);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const [rows] = await getConnection().execute(
      `SELECT a.id, DATE_FORMAT(a.date, '%Y-%m-%d') date, TIME_FORMAT(a.time, '%H:%i') time,
         a.status, s.name service
       FROM appointments a JOIN services s ON s.id = a.service_id
       JOIN clients c ON c.id = a.client_id JOIN users u ON u.email = c.email
       WHERE u.id = ? ORDER BY a.date DESC, a.time DESC`, [req.user.id]
    );
    return res.json(rows);
  } catch (error) {
    return next(error);
  }
});

router.post('/', async (req, res, next) => {
  const { date, time, serviceId } = req.body ?? {};
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      typeof time !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time) ||
      !Number.isSafeInteger(serviceId) || serviceId < 1) {
    return res.status(400).json({ message: 'Date, heure ou service invalide.' });
  }
  const day = new Date(date + 'T00:00:00Z');
  if (!Number.isFinite(day.getTime()) || day.toISOString().slice(0, 10) !== date ||
      date + ' ' + time <= localClock.format(new Date())) {
    return res.status(400).json({ message: 'Choisissez une date et une heure à venir.' });
  }
  let connection;
  try {
    connection = await getConnection().getConnection();
    await connection.beginTransaction();
    const [[user]] = await connection.execute('SELECT email, full_name FROM users WHERE id = ? FOR UPDATE', [req.user.id]);
    if (!user) {
      await connection.rollback();
      return res.status(401).json({ message: 'Session expirée.' });
    }
    const [[slot]] = await connection.execute(
      `SELECT s.duration, h.open_time, h.close_time FROM services s
       JOIN business_hours h ON h.day_of_week = ? AND h.is_closed = FALSE
       WHERE s.id = ? AND s.active = TRUE`, [day.getUTCDay(), serviceId]
    );
    if (!slot?.open_time || !slot.close_time || minutes(time) < minutes(slot.open_time) ||
        minutes(time) + slot.duration > minutes(slot.close_time)) {
      await connection.rollback();
      return res.status(400).json({ message: 'Ce créneau est hors des horaires du service.' });
    }

    await connection.execute(
      'INSERT INTO clients (full_name, email) VALUES (?, ?) ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)',
      [user.full_name, user.email]
    );
    const [[client]] = await connection.execute('SELECT id FROM clients WHERE email = ?', [user.email]);
    const [overlap] = await connection.execute(
      `SELECT id FROM appointments WHERE client_id = ? AND date = ? AND status IN ('scheduled', 'confirmed')
       AND TIME_TO_SEC(time) < ? AND TIME_TO_SEC(time) + duration * 60 > ? LIMIT 1`,
      [client.id, date, (minutes(time) + slot.duration) * 60, minutes(time) * 60]
    );
    if (overlap.length) {
      await connection.rollback();
      return res.status(409).json({ message: 'Un rendez-vous existe déjà sur ce créneau.' });
    }

    const [result] = await connection.execute(
      'INSERT INTO appointments (client_id, service_id, date, time, duration) VALUES (?, ?, ?, ?, ?)',
      [client.id, serviceId, date, time, slot.duration]
    );
    await connection.commit();
    return res.status(201).json({ id: result.insertId, status: 'scheduled' });
  } catch (error) {
    if (connection) await connection.rollback();
    return next(error);
  } finally {
    connection?.release();
  }
});

module.exports = router;
