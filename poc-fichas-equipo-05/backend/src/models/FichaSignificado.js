/**
 * Modelo Sequelize para `ficha_significado` (RF-05).
 * Almacena hasta 3 significados culturales ordenados (orden: 1, 2, 3) por ficha.
 *
 * Referencia: Issue #4 - Modelos de núcleo (Informante, Ficha, Significados)
 */
const { DataTypes } = require('sequelize');
const { sequelize, DB_SCHEMA } = require('../config/database');

const FichaSignificado = sequelize.define(
  'FichaSignificado',
  {
    ficha_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      allowNull: false
    },
    orden: {
      type: DataTypes.SMALLINT,
      primaryKey: true,
      allowNull: false,
      validate: { min: 1, max: 3 }
    },
    significado: {
      type: DataTypes.STRING(150),
      allowNull: false
    }
  },
  {
    tableName: 'ficha_significado',
    schema: DB_SCHEMA,
    timestamps: false
  }
);

module.exports = FichaSignificado;
