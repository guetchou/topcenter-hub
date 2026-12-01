const { getConnection } = require('../db/connection');

module.exports = async function (req, res, next) {
  try {
    const [[user]] = await getConnection().execute('SELECT role FROM users WHERE id = ?', [req.user.id]);
    if (user?.role !== 'admin') return res.status(403).json({ message: 'Accès administrateur requis.' });
    return next();
  } catch (error) {
    return next(error);
  }
};
