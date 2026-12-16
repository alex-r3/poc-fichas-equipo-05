/**
 * Modelo Sequelize para la entidad central `ficha` (RF-01 a RF-05, RF-14, RF-15).
 * El campo `codigo` se omite en INSERT para que PostgreSQL lo genere mediante
 * la secuencia `ficha_codigo_seq` con formato 'FIC-001' (RF-01).
 *
 * Referencia: Issue #4 - Modelos de núcleo (Informante, Ficha, Significados)
 */
const { DataTypes } = require('sequelize');
const { sequelize, DB_SCHEMA } = require('../config/database');

const Ficha = sequelize.define(
  'Ficha',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    codigo: {
      type: DataTypes.STRING(20),
      allowNull: true,
      unique: true
    },
    informante_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    consentimiento_informado: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      validate: {
        isTrue(value) {
          if (value !== true) {
            throw new Error('El consentimiento informado es obligatorio y debe ser verdadero (RF-14).');
          }
        }
      }
    },
    // A. Datos del registro (RF-02)
    fecha_registro: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    comunidad: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    latitud: {
      type: DataTypes.DECIMAL(10, 7),
      allowNull: true,
      validate: { min: -90, max: 90 }
    },
    longitud: {
      type: DataTypes.DECIMAL(10, 7),
      allowNull: true,
      validate: { min: -180, max: 180 }
    },
    altitud_msnm: {
      type: DataTypes.SMALLINT,
      allowNull: false,
      validate: { min: 0, max: 7000 }
    },
    // B. Datos de la entrevista y aprendizaje (RF-03)
    idioma_entrevista: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    anios_preparando: {
      type: DataTypes.SMALLINT,
      allowNull: false,
      validate: { min: 0, max: 120 }
    },
    aprendio_de: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    relato_aprendizaje: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    // C. Datos del plato (RF-04)
    nombre_comun_plato: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    nombre_lengua_local: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    tipo_plato: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    ocasion_principal: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    frecuencia: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    frecuencia_motivo: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    tiempo_total_horas: {
      type: DataTypes.DECIMAL(6, 2),
      allowNull: false,
      validate: { min: 0.01 }
    },
    quien_prepara_actual: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    // E. Servicio y hospitalidad (RF-05, opcionales)
    como_come: {
      type: DataTypes.STRING(150),
      allowNull: true
    },
    como_sirve: {
      type: DataTypes.STRING(150),
      allowNull: true
    },
    orden_servicio: {
      type: DataTypes.STRING(150),
      allowNull: true
    },
    comida_dia: {
      type: DataTypes.STRING(150),
      allowNull: true
    }
  },
  {
    tableName: 'ficha',
    schema: DB_SCHEMA,
    timestamps: false
  }
);

module.exports = Ficha;
