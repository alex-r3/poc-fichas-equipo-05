/**
 * Definición dinámica de los 28 modelos de catálogo del esquema `ficha_campo`.
 * Cumple con RF-06 (catálogos fijos cargados por el equipo, indicador `es_otro`),
 * RF-08 (ámbito ANIMAL / VEGETAL en `categoria_ingrediente` y `parte_utilizada`)
 * y RF-09 (tipos TODO_ANIO, PERIODO, MES, OTRO en `periodo_disponibilidad`).
 *
 * Referencia: Issue #2 - Modelos Sequelize para los 28 catálogos maestros
 */
const { DataTypes } = require('sequelize');
const { sequelize, DB_SCHEMA } = require('../config/database');

// Lista de los 25 catálogos simples con estructura uniforme (id, nombre, orden, es_otro)
const CATALOGOS_SIMPLES = [
  'comunidad',
  'sexo',
  'rango_edad',
  'rol_comunidad',
  'idioma',
  'fuente_aprendizaje',
  'tipo_plato',
  'ocasion',
  'frecuencia_preparacion',
  'significado',
  'obtencion',
  'como_come',
  'como_sirve',
  'orden_servicio',
  'comida_dia',
  'valor_energetico',
  'disponibilidad_actual',
  'procesamiento_previo',
  'quien_prepara',
  'tecnica_culinaria',
  'tecnica_local',
  'unidad',
  'utensilio',
  'equipo',
  'responsable_paso'
];

const modelosCatalogos = {};

for (const nombreTabla of CATALOGOS_SIMPLES) {
  modelosCatalogos[nombreTabla] = sequelize.define(
    nombreTabla,
    {
      id: {
        type: DataTypes.SMALLINT,
        primaryKey: true,
        autoIncrement: true
      },
      nombre: {
        type: DataTypes.STRING(150),
        allowNull: false,
        unique: true
      },
      orden: {
        type: DataTypes.SMALLINT,
        allowNull: false,
        unique: true
      },
      es_otro: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
      }
    },
    {
      tableName: nombreTabla,
      schema: DB_SCHEMA,
      timestamps: false
    }
  );
}

// Catálogo especial 1: categoria_ingrediente (incluye columna `ambito`: ANIMAL | VEGETAL)
modelosCatalogos.categoria_ingrediente = sequelize.define(
  'categoria_ingrediente',
  {
    id: {
      type: DataTypes.SMALLINT,
      primaryKey: true,
      autoIncrement: true
    },
    nombre: {
      type: DataTypes.STRING(150),
      allowNull: false,
      unique: true
    },
    ambito: {
      type: DataTypes.STRING(7),
      allowNull: false,
      validate: { isIn: [['ANIMAL', 'VEGETAL']] }
    },
    orden: {
      type: DataTypes.SMALLINT,
      allowNull: false,
      unique: true
    },
    es_otro: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    }
  },
  {
    tableName: 'categoria_ingrediente',
    schema: DB_SCHEMA,
    timestamps: false
  }
);

// Catálogo especial 2: parte_utilizada (unifica PartesVegetal y PartesAnimal por `ambito`)
modelosCatalogos.parte_utilizada = sequelize.define(
  'parte_utilizada',
  {
    id: {
      type: DataTypes.SMALLINT,
      primaryKey: true,
      autoIncrement: true
    },
    nombre: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    ambito: {
      type: DataTypes.STRING(7),
      allowNull: false,
      validate: { isIn: [['ANIMAL', 'VEGETAL']] }
    },
    orden: {
      type: DataTypes.SMALLINT,
      allowNull: false
    },
    es_otro: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    }
  },
  {
    tableName: 'parte_utilizada',
    schema: DB_SCHEMA,
    timestamps: false
  }
);

// Catálogo especial 3: periodo_disponibilidad (incluye `tipo`: TODO_ANIO | PERIODO | MES | OTRO)
modelosCatalogos.periodo_disponibilidad = sequelize.define(
  'periodo_disponibilidad',
  {
    id: {
      type: DataTypes.SMALLINT,
      primaryKey: true,
      autoIncrement: true
    },
    nombre: {
      type: DataTypes.STRING(150),
      allowNull: false,
      unique: true
    },
    tipo: {
      type: DataTypes.STRING(10),
      allowNull: false,
      validate: { isIn: [['TODO_ANIO', 'PERIODO', 'MES', 'OTRO']] }
    },
    orden: {
      type: DataTypes.SMALLINT,
      allowNull: false,
      unique: true
    },
    es_otro: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    }
  },
  {
    tableName: 'periodo_disponibilidad',
    schema: DB_SCHEMA,
    timestamps: false
  }
);

module.exports = {
  modelosCatalogos,
  CATALOGOS_SIMPLES,
  TODOS_LOS_CATALOGOS: Object.keys(modelosCatalogos)
};
