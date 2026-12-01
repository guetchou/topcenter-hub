
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const helmet = require('helmet');
const path = require('path');
const { createConnection } = require('./db/connection');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const publicContentRoutes = require('./routes/publicContent');
const customerAppointments = require('./routes/customerAppointments');
const contactRoutes = require('./routes/contact');
const logger = require('./utils/logger');
const { generalLimiter } = require('./middleware/rateLimiter');

// Initialiser l'application Express
const app = express();
if (process.env.TRUST_SINGLE_PROXY === 'true') app.set('trust proxy', 1);
const PORT = process.env.PORT || 4000;

// Configuration CORS
const corsOptions = {
  origin: process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : ['http://localhost:5173'],
  credentials: true,
  optionsSuccessStatus: 200
};

// Middleware de sécurité et configuration
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));
app.use(cors(corsOptions));
app.use('/api', generalLimiter);
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));

// Logging middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.url}`, {
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });
  next();
});

// Health check endpoint
app.get('/healthcheck', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
if (process.env.NODE_ENV !== 'production') app.use('/api/deploy', require('./routes/deploy'));
app.use('/api/content', publicContentRoutes);
app.use('/api/appointments', customerAppointments);
app.use('/api/contact', contactRoutes);

// Route pour l'API info
app.get('/api', (req, res) => {
  res.json({
    name: 'TopCenter API',
    version: process.env.API_VERSION || 'v1',
    description: 'API Backend pour TopCenter',
    endpoints: {
      auth: '/api/auth',
      users: '/api/users',
      content: '/api/content',
      appointments: '/api/appointments',
      contact: '/api/contact'
    }
  });
});

// Servir les fichiers statiques du frontend en production
if (process.env.NODE_ENV === 'production') {
  const legacyPaths = {
    '/index': '/',
    '/index.php': '/',
    '/nos-contacts': '/contact',
    '/notre-equipe': '/team',
    '/politique-de-confidentialite': '/privacy-policy',
    '/services/call-center': '/services#call-center',
    '/services/online-sales': '/services#online-sales',
    '/services/telephony-system': '/services#telephony-system',
  };
  for (const [oldPath, target] of Object.entries(legacyPaths)) {
    app.get(oldPath, (req, res) => {
      const queryStart = req.originalUrl.indexOf('?');
      const [pathname, fragment] = target.split('#');
      const query = queryStart < 0 ? '' : req.originalUrl.slice(queryStart);
      return res.redirect(308, pathname + query + (fragment ? '#' + fragment : ''));
    });
  }
  app.use(express.static(path.join(__dirname, '../dist')));
  
  // Route fallback pour SPA
  const index = path.join(__dirname, '../dist', 'index.html');
  app.get(require('./content/web-routes.json'), (req, res) => res.sendFile(index));
  app.get(/^(?!\/api(?:\/|$)).*/i, (req, res, next) => {
    if (path.extname(req.path) || !req.accepts('html')) return next();
    return res.status(404).sendFile(index);
  });
}

// Gestionnaire d'erreurs 404
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route non trouvée',
    path: req.originalUrl
  });
});

// Gestionnaire d'erreurs global
app.use((err, req, res, next) => {
  logger.error('Erreur non gérée:', err);
  
  res.status(err.status || 500).json({
    success: false,
    message: process.env.NODE_ENV === 'production' 
      ? 'Erreur interne du serveur' 
      : err.message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Initialiser la base de données et démarrer le serveur
const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET doit être configuré.');
    await createConnection();
    logger.info('Connexion à la base de données établie');
    
    app.listen(PORT, () => {
      logger.info(`Serveur démarré sur le port ${PORT}`);
      logger.info(`Environnement: ${process.env.NODE_ENV || 'development'}`);
      logger.info(`Health check: http://localhost:${PORT}/healthcheck`);
    });
  } catch (error) {
    logger.error('Erreur lors du démarrage du serveur:', error);
    process.exit(1);
  }
};

// Gestion des signaux pour arrêt propre
process.on('SIGTERM', () => {
  logger.info('SIGTERM reçu, arrêt du serveur...');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT reçu, arrêt du serveur...');
  process.exit(0);
});

startServer();

module.exports = app;
