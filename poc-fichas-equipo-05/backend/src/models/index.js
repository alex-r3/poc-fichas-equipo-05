/**
 * Punto central de exportación de modelos y definición de asociaciones Sequelize.
 * Configura las relaciones 1:N y N:M reflejando las claves foráneas y
 * reglas de borrado en cascada (RF-16) y protección de ingredientes en uso (RF-11).
 *
 * Referencia: Issue #5 - Modelos de Ingredientes, Disponibilidad, Pasos y Asociaciones
 */
const { sequelize } = require('../config/database');
const Informante = require('./Informante');
const Ficha = require('./Ficha');
const FichaSignificado = require('./FichaSignificado');
const FichaIngrediente = require('./FichaIngrediente');
const DisponibilidadIngrediente = require('./DisponibilidadIngrediente');
const Paso = require('./Paso');
const PasoIngrediente = require('./PasoIngrediente');
const { modelosCatalogos } = require('./Catalogos');

// 1. Informante <-> Ficha (1:N)
Informante.hasMany(Ficha, { foreignKey: 'informante_id', as: 'fichas' });
Ficha.belongsTo(Informante, { foreignKey: 'informante_id', as: 'informante' });

// 2. Ficha <-> FichaSignificado (1:N, máximo 3)
Ficha.hasMany(FichaSignificado, {
  foreignKey: 'ficha_id',
  as: 'significados',
  onDelete: 'CASCADE'
});
FichaSignificado.belongsTo(Ficha, { foreignKey: 'ficha_id', as: 'ficha' });

// 3. Ficha <-> FichaIngrediente (1:N)
Ficha.hasMany(FichaIngrediente, {
  foreignKey: 'ficha_id',
  as: 'ingredientes',
  onDelete: 'CASCADE'
});
FichaIngrediente.belongsTo(Ficha, { foreignKey: 'ficha_id', as: 'ficha' });

// 4. FichaIngrediente <-> DisponibilidadIngrediente (1:N multivalor)
FichaIngrediente.hasMany(DisponibilidadIngrediente, {
  foreignKey: 'ficha_ingrediente_id',
  as: 'disponibilidades',
  onDelete: 'CASCADE'
});
DisponibilidadIngrediente.belongsTo(FichaIngrediente, {
  foreignKey: 'ficha_ingrediente_id',
  as: 'ingrediente'
});

// 5. Ficha <-> Paso (1:N)
Ficha.hasMany(Paso, {
  foreignKey: 'ficha_id',
  as: 'pasos',
  onDelete: 'CASCADE'
});
Paso.belongsTo(Ficha, { foreignKey: 'ficha_id', as: 'ficha' });

// 6. Paso <-> FichaIngrediente (N:M mediante PasoIngrediente)
Paso.belongsToMany(FichaIngrediente, {
  through: PasoIngrediente,
  foreignKey: 'paso_id',
  otherKey: 'ficha_ingrediente_id',
  as: 'ingredientes_usados'
});
FichaIngrediente.belongsToMany(Paso, {
  through: PasoIngrediente,
  foreignKey: 'ficha_ingrediente_id',
  otherKey: 'paso_id',
  as: 'pasos_donde_interviene'
});

Paso.hasMany(PasoIngrediente, { foreignKey: 'paso_id', as: 'vinculos_ingredientes' });
FichaIngrediente.hasMany(PasoIngrediente, { foreignKey: 'ficha_ingrediente_id', as: 'vinculos_pasos' });
PasoIngrediente.belongsTo(Paso, { foreignKey: 'paso_id', as: 'paso' });
PasoIngrediente.belongsTo(FichaIngrediente, { foreignKey: 'ficha_ingrediente_id', as: 'ingrediente' });

module.exports = {
  sequelize,
  Informante,
  Ficha,
  FichaSignificado,
  FichaIngrediente,
  DisponibilidadIngrediente,
  Paso,
  PasoIngrediente,
  modelosCatalogos
};
