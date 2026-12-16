/**
 * Configuración de la aplicación Express.
 * Registra middlewares de seguridad (Helmet), CORS, parseo JSON/URL-encoded,
 * registro de peticiones (Morgan), rutas de la API y manejador global de errores.
 *
 * Referencia: Issue #12 - Ensamblaje principal de Express, rutas REST y documentación
 */
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const apiRoutes = require('./routes');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors());
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use('/api', apiRoutes);

app.get('/', (req, res) => {
  res.json({
    ok: true,
    proyecto: 'PoC Registro Digital de Fichas de Campo — Saberes Ancestrales (EMPOWER2LIV@UTN)',
    endpoints_base: {
      health: '/api/health',
      catalogos: '/api/catalogos',
      informantes: '/api/informantes',
      fichas: '/api/fichas',
      ingredientes: '/api/ingredientes',
      pasos: '/api/pasos'
    }
  });
});

app.use((req, res) => {
  res.status(404).json({
    ok: false,
    mensaje: `Ruta no encontrada: ${req.method} ${req.originalUrl}`
  });
});

app.use(errorHandler);

module.exports = app;
