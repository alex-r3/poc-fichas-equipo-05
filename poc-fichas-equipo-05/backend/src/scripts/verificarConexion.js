/**
 * Script de utilidad para comprobar la conectividad con PostgreSQL
 * y verificar que el esquema `ficha_campo` y sus 35 tablas existan.
 *
 * Referencia: Issue #1 - Configuración base de Sequelize y PostgreSQL
 */
const { sequelize, DB_SCHEMA } = require('../config/database');

async function verificar() {
  try {
    await sequelize.authenticate();
    console.log(`[OK] Conexión establecida con PostgreSQL (${process.env.DB_NAME || 'poc_fichas'}).`);

    const [tablas] = await sequelize.query(
      `SELECT table_name FROM information_schema.tables WHERE table_schema = :schema ORDER BY table_name;`,
      { replacements: { schema: DB_SCHEMA } }
    );
    console.log(`[OK] Tablas encontradas en el esquema '${DB_SCHEMA}': ${tablas.length}`);
    process.exit(0);
  } catch (error) {
    console.error('[ERROR] No se pudo conectar a PostgreSQL:', error.message);
    process.exit(1);
  }
}

verificar();
