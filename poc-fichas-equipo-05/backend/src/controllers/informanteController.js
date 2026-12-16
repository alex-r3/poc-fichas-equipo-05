/**
 * Controlador CRUD para la entidad `informante` (RF-03).
 *
 * Referencia: Issue #6 - Middleware de errores PostgreSQL/Sequelize y CRUD de Informantes
 */
const { Informante, Ficha } = require('../models');

async function listarInformantes(req, res, next) {
  try {
    const informantes = await Informante.findAll({
      order: [['id', 'ASC']],
      include: [
        {
          model: Ficha,
          as: 'fichas',
          attributes: ['id', 'codigo', 'nombre_comun_plato', 'comunidad', 'fecha_registro']
        }
      ]
    });
    return res.json({ ok: true, total: informantes.length, data: informantes });
  } catch (error) {
    return next(error);
  }
}

async function obtenerInformante(req, res, next) {
  try {
    const informante = await Informante.findByPk(req.params.id, {
      include: [{ model: Ficha, as: 'fichas' }]
    });
    if (!informante) {
      return res.status(404).json({ ok: false, mensaje: 'Informante no encontrado.' });
    }
    return res.json({ ok: true, data: informante });
  } catch (error) {
    return next(error);
  }
}

async function crearInformante(req, res, next) {
  try {
    const { codigo, rango_edad, sexo, rol_comunidad } = req.body;
    const nuevo = await Informante.create({
      codigo,
      rango_edad,
      sexo,
      rol_comunidad
    });
    return res.status(201).json({
      ok: true,
      mensaje: 'Informante registrado correctamente.',
      data: nuevo
    });
  } catch (error) {
    return next(error);
  }
}

async function actualizarInformante(req, res, next) {
  try {
    const informante = await Informante.findByPk(req.params.id);
    if (!informante) {
      return res.status(404).json({ ok: false, mensaje: 'Informante no encontrado.' });
    }
    const { codigo, rango_edad, sexo, rol_comunidad } = req.body;
    await informante.update({
      ...(codigo !== undefined && { codigo }),
      ...(rango_edad !== undefined && { rango_edad }),
      ...(sexo !== undefined && { sexo }),
      ...(rol_comunidad !== undefined && { rol_comunidad })
    });
    return res.json({
      ok: true,
      mensaje: 'Informante actualizado correctamente.',
      data: informante
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listarInformantes,
  obtenerInformante,
  crearInformante,
  actualizarInformante
};
