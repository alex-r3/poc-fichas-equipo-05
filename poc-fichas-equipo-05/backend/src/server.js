/**
 * Punto de entrada del servidor HTTP Node.js.
 * Valida la conexión a PostgreSQL mediante Sequelize antes de escuchar peticiones.
 *
 * Referencia: Issue #12 - Ensamblaje principal de Express, rutas REST y documentación
 */
require('dotenv').config();
const app = require('./app');
const { sequelize, DB_SCHEMA } = require('./config/database');

const PORT = Number(process.env.PORT) || 3000;

async function iniciarServidor() {
  try {
    await sequelize.authenticate();
    console.log(`[DB] Conectado a PostgreSQL (esquema: ${DB_SCHEMA}).`);

    app.listen(PORT, () => {
      console.log(`[API] Servidor escuchando en http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('[FATAL] Error al iniciar el servidor:', error.message);
    process.exit(1);
  }
}

iniciarServidor();
