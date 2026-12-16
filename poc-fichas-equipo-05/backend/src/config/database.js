/**
 * Configuración de la conexión a PostgreSQL mediante Sequelize ORM.
 * Establece el esquema `ficha_campo` por defecto para todas las consultas
 * y configura el pool de conexiones para operaciones transaccionales.
 *
 * Referencia: Issue #1 - Configuración base de Sequelize y PostgreSQL
 */
require('dotenv').config();
const { Sequelize } = require('sequelize');

const DB_SCHEMA = process.env.DB_SCHEMA || 'ficha_campo';

const sequelize = new Sequelize(
  process.env.DB_NAME || 'poc_fichas',
  process.env.DB_USER || 'postgres',
  process.env.DB_PASSWORD || 'postgres',
  {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 5432,
    dialect: 'postgres',
    schema: DB_SCHEMA,
    logging: false,
    define: {
      schema: DB_SCHEMA,
      timestamps: false,
      freezeTableName: true,
      underscored: true
    },
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000
    },
    dialectOptions: {
      prependSearchPath: true
    }
  }
);

// Hook de conexión para fijar el search_path en cada sesión del pool
sequelize.addHook('afterConnect', async (connection) => {
  await connection.query(`SET search_path TO ${DB_SCHEMA}, public;`);
});

module.exports = {
  sequelize,
  DB_SCHEMA
};
