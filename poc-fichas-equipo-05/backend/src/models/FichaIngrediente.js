/**
 * Modelo Sequelize para `ficha_ingrediente` (RF-07 y RF-08).
 * Sin límite de ingredientes por ficha; `orden` se autogenera mediante trigger
 * si llega como null, y `cantidad` es TEXT para soportar expresiones locales
 * como 'Al gusto' o '2 atados'.
 *
 * Referencia: Issue #5 - Modelos de Ingredientes, Disponibilidad, Pasos y Asociaciones
 */
const { DataTypes } = require('sequelize');
const { sequelize, DB_SCHEMA } = require('../config/database');

const FichaIngrediente = sequelize.define(
  'FichaIngrediente',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    ficha_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    orden: {
      type: DataTypes.SMALLINT,
      allowNull: true
    },
    nombre_comun: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    nombre_local: {
      type: DataTypes.STRING(150),
      allowNull: true
    },
    nombre_cientifico: {
      type: DataTypes.STRING(200),
      allowNull: true
    },
    categoria: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    valor_energetico: {
      type: DataTypes.STRING(150),
      allowNull: true
    },
    parte_utilizada: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    unidad: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    cantidad: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    procesamiento_previo: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    es_indispensable: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    obtencion: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    disponibilidad_actual: {
      type: DataTypes.STRING(150),
      allowNull: false
    }
  },
  {
    tableName: 'ficha_ingrediente',
    schema: DB_SCHEMA,
    timestamps: false
  }
);

module.exports = FichaIngrediente;
