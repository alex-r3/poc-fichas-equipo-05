/**
 * Modelo Sequelize para la tabla puente `paso_ingrediente` (RF-11).
 * Vincula cada paso con los ingredientes que intervienen en él dentro de la misma ficha.
 *
 * Referencia: Issue #5 - Modelos de Ingredientes, Disponibilidad, Pasos y Asociaciones
 */
const { DataTypes } = require('sequelize');
const { sequelize, DB_SCHEMA } = require('../config/database');

const PasoIngrediente = sequelize.define(
  'PasoIngrediente',
  {
    ficha_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    paso_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      allowNull: false
    },
    ficha_ingrediente_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      allowNull: false
    }
  },
  {
    tableName: 'paso_ingrediente',
    schema: DB_SCHEMA,
    timestamps: false
  }
);

module.exports = PasoIngrediente;
