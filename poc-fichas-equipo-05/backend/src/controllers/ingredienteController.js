/**
 * Controlador de Ingredientes y Disponibilidad Agrícola (RF-07, RF-08, RF-09, RF-11).
 *
 * Referencia: Issue #9 - CRUD de Ingredientes, disponibilidades N:M y protección RF-11
 */
const { Op } = require('sequelize');
const {
  sequelize,
  Ficha,
  FichaIngrediente,
  DisponibilidadIngrediente,
  PasoIngrediente,
  Paso
} = require('../models');

async function listarIngredientesPorFicha(req, res, next) {
  try {
    const { fichaId } = req.params;
    const ingredientes = await FichaIngrediente.findAll({
      where: { ficha_id: fichaId },
      order: [['orden', 'ASC']],
      include: [
        { model: DisponibilidadIngrediente, as: 'disponibilidades' },
        {
          model: Paso,
          as: 'pasos_donde_interviene',
          attributes: ['id', 'orden', 'descripcion'],
          through: { attributes: [] }
        }
      ]
    });

    return res.json({ ok: true, total: ingredientes.length, data: ingredientes });
  } catch (error) {
    return next(error);
  }
}

async function agregarIngrediente(req, res, next) {
  const t = await sequelize.transaction();
  try {
    const { fichaId } = req.params;
    const ficha = await Ficha.findByPk(fichaId, { transaction: t });
    if (!ficha) {
      await t.rollback();
      return res.status(404).json({ ok: false, mensaje: 'Ficha no encontrada.' });
    }

    const { disponibilidades = [], ...camposIng } = req.body;
    const nuevoIng = await FichaIngrediente.create(
      {
        ...camposIng,
        ficha_id: ficha.id
      },
      { transaction: t }
    );

    if (Array.isArray(disponibilidades)) {
      for (const periodo of disponibilidades) {
        await DisponibilidadIngrediente.create(
          {
            ficha_ingrediente_id: nuevoIng.id,
            periodo
          },
          { transaction: t }
        );
      }
    }

    await t.commit();
    const completo = await FichaIngrediente.findByPk(nuevoIng.id, {
      include: [{ model: DisponibilidadIngrediente, as: 'disponibilidades' }]
    });

    return res.status(201).json({
      ok: true,
      mensaje: `Ingrediente N° ${completo.orden} agregado correctamente.`,
      data: completo
    });
  } catch (error) {
    await t.rollback();
    return next(error);
  }
}

async function actualizarIngrediente(req, res, next) {
  const t = await sequelize.transaction();
  try {
    const ing = await FichaIngrediente.findByPk(req.params.id, { transaction: t });
    if (!ing) {
      await t.rollback();
      return res.status(404).json({ ok: false, mensaje: 'Ingrediente no encontrado.' });
    }

    const { disponibilidades, ...camposActualizables } = req.body;
    delete camposActualizables.id;
    delete camposActualizables.ficha_id;

    await ing.update(camposActualizables, { transaction: t });

    if (Array.isArray(disponibilidades)) {
      await DisponibilidadIngrediente.destroy({
        where: { ficha_ingrediente_id: ing.id },
        transaction: t
      });
      for (const periodo of disponibilidades) {
        await DisponibilidadIngrediente.create(
          {
            ficha_ingrediente_id: ing.id,
            periodo
          },
          { transaction: t }
        );
      }
    }

    await t.commit();
    const actualizado = await FichaIngrediente.findByPk(ing.id, {
      include: [{ model: DisponibilidadIngrediente, as: 'disponibilidades' }]
    });

    return res.json({
      ok: true,
      mensaje: 'Ingrediente actualizado correctamente.',
      data: actualizado
    });
  } catch (error) {
    await t.rollback();
    return next(error);
  }
}

async function eliminarIngrediente(req, res, next) {
  const t = await sequelize.transaction();
  try {
    const { forzar } = req.query;
    const ing = await FichaIngrediente.findByPk(req.params.id, {
      transaction: t,
      include: [
        {
          model: Paso,
          as: 'pasos_donde_interviene',
          attributes: ['id', 'orden', 'descripcion'],
          through: { attributes: [] }
        }
      ]
    });

    if (!ing) {
      await t.rollback();
      return res.status(404).json({ ok: false, mensaje: 'Ingrediente no encontrado.' });
    }

    const pasosVinculados = ing.pasos_donde_interviene || [];
    if (pasosVinculados.length > 0 && forzar !== 'true') {
      await t.rollback();
      return res.status(409).json({
        ok: false,
        codigo_error: 'INGREDIENTE_EN_USO_EN_PASO',
        requiere_confirmacion: true,
        mensaje: `El ingrediente «${ing.nombre_comun}» (N° ${ing.orden}) está vinculado a ${pasosVinculados.length} paso(s) de preparación. Confirme con ?forzar=true para desvincularlo y eliminarlo (RF-11).`,
        pasos_afectados: pasosVinculados
      });
    }

    const fichaId = ing.ficha_id;
    const ordenEliminado = ing.orden;

    if (pasosVinculados.length > 0) {
      await PasoIngrediente.destroy({
        where: { ficha_ingrediente_id: ing.id },
        transaction: t
      });
    }

    await ing.destroy({ transaction: t });

    const restantes = await FichaIngrediente.findAll({
      where: { ficha_id: fichaId, orden: { [Op.gt]: ordenEliminado } },
      order: [['orden', 'ASC']],
      transaction: t
    });
    for (const item of restantes) {
      await item.update({ orden: item.orden - 1 }, { transaction: t });
    }

    await t.commit();
    return res.json({
      ok: true,
      mensaje: `Ingrediente eliminado y numeración reordenada correctamente.`
    });
  } catch (error) {
    await t.rollback();
    return next(error);
  }
}

module.exports = {
  listarIngredientesPorFicha,
  agregarIngrediente,
  actualizarIngrediente,
  eliminarIngrediente
};
