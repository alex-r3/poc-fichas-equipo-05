/**
 * Modelo Sequelize para `paso` de preparación (RF-10 y RF-12).
 * Soporta almacenamiento binario BYTEA (`evidencia_imagen`) de hasta 5 MB
 * junto con `evidencia_nombre_archivo` y `evidencia_tipo_mime`.
 *
 * Referencia: Issue #5 - Modelos de Ingredientes, Disponibilidad, Pasos y Asociaciones
 */
const { DataTypes } = require('sequelize');
const { sequelize, DB_SCHEMA } = require('../config/database');

const Paso = sequelize.define(
  'Paso',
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
    descripcion: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    tecnica_culinaria: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    tecnica_local: {
      type: DataTypes.STRING(150),
      allowNull: true
    },
    utensilio: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    equipo: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    tiempo_min: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 1 }
    },
    responsable: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    gesto_ritual: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    evidencia_imagen: {
      type: DataTypes.BLOB('long'),
      allowNull: true
    },
    evidencia_nombre_archivo: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    evidencia_tipo_mime: {
      type: DataTypes.STRING(100),
      allowNull: true
    }
  },
  {
    tableName: 'paso',
    schema: DB_SCHEMA,
    timestamps: false
  }
);

module.exports = Paso;
