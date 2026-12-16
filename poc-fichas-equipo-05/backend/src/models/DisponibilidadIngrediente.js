/**
 * Modelo Sequelize para `disponibilidad_ingrediente` (RF-09).
 * Relación multivalor N:M entre ingrediente y períodos/meses agrícolas.
 *
 * Referencia: Issue #5 - Modelos de Ingredientes, Disponibilidad, Pasos y Asociaciones
 */
const { DataTypes } = require('sequelize');
const { sequelize, DB_SCHEMA } = require('../config/database');

const DisponibilidadIngrediente = sequelize.define(
  'DisponibilidadIngrediente',
  {
    ficha_ingrediente_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      allowNull: false
    },
    periodo: {
      type: DataTypes.STRING(150),
      primaryKey: true,
      allowNull: false
    }
  },
  {
    tableName: 'disponibilidad_ingrediente',
    schema: DB_SCHEMA,
    timestamps: false
  }
);

module.exports = DisponibilidadIngrediente;
