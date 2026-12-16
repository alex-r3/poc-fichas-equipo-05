/**
 * Modelo Sequelize para la entidad `informante` (3FN, RF-03).
 * Almacena los datos demográficos de la persona informante separados de la ficha,
 * permitiendo que un mismo informante aporte múltiples fichas de platos.
 *
 * Referencia: Issue #4 - Modelos de núcleo (Informante, Ficha, Significados)
 */
const { DataTypes } = require('sequelize');
const { sequelize, DB_SCHEMA } = require('../config/database');

const Informante = sequelize.define(
  'Informante',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    codigo: {
      type: DataTypes.STRING(40),
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: { msg: 'El código del informante no puede estar vacío.' }
      }
    },
    rango_edad: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    sexo: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    rol_comunidad: {
      type: DataTypes.STRING(150),
      allowNull: false
    }
  },
  {
    tableName: 'informante',
    schema: DB_SCHEMA,
    timestamps: false
  }
);

module.exports = Informante;
