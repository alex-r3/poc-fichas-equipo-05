/**
 * Controlador de Pasos de Preparación y Evidencia Fotográfica (RF-10, RF-11, RF-12).
 *
 * Referencia: Issue #10 - CRUD de Pasos, vínculos N:M con ingredientes y carga de evidencia BYTEA
 */
const { Op } = require('sequelize');
const {
  sequelize,
  Ficha,
  Paso,
  FichaIngrediente,
  PasoIngrediente
} = require('../models');

async function listarPasosPorFicha(req, res, next) {
  try {
    const { fichaId } = req.params;
    const pasos = await Paso.findAll({
      where: { ficha_id: fichaId },
      order: [['orden', 'ASC']],
      attributes: { exclude: ['evidencia_imagen'] },
      include: [
        {
          model: FichaIngrediente,
          as: 'ingredientes_usados',
          attributes: ['id', 'orden', 'nombre_comun'],
          through: { attributes: [] }
        }
      ]
    });

    const data = pasos.map((p) => {
      const obj = p.toJSON();
      return {
        ...obj,
        tiene_evidencia: Boolean(obj.evidencia_nombre_archivo),
        url_evidencia: obj.evidencia_nombre_archivo ? `/api/pasos/${obj.id}/evidencia` : null
      };
    });

    return res.json({ ok: true, total: data.length, data });
  } catch (error) {
    return next(error);
  }
}

async function crearPaso(req, res, next) {
  const t = await sequelize.transaction();
  try {
    const { fichaId } = req.params;
    const ficha = await Ficha.findByPk(fichaId, { transaction: t });
    if (!ficha) {
      await t.rollback();
      return res.status(404).json({ ok: false, mensaje: 'Ficha no encontrada.' });
    }

    let { ingredientes_ids = [], ...camposPaso } = req.body;
    if (typeof ingredientes_ids === 'string') {
      ingredientes_ids = JSON.parse(ingredientes_ids);
    }

    if (req.file) {
      camposPaso.evidencia_imagen = req.file.buffer;
      camposPaso.evidencia_nombre_archivo = req.file.originalname;
      camposPaso.evidencia_tipo_mime = req.file.mimetype;
    }

    const nuevoPaso = await Paso.create(
      {
        ...camposPaso,
        ficha_id: ficha.id
      },
      { transaction: t }
    );

    if (Array.isArray(ingredientes_ids) && ingredientes_ids.length > 0) {
      for (const ingId of ingredientes_ids) {
        await PasoIngrediente.create(
          {
            ficha_id: ficha.id,
            paso_id: nuevoPaso.id,
            ficha_ingrediente_id: Number(ingId)
          },
          { transaction: t }
        );
      }
    }

    await t.commit();

    const creado = await Paso.findByPk(nuevoPaso.id, {
      attributes: { exclude: ['evidencia_imagen'] },
      include: [
        {
          model: FichaIngrediente,
          as: 'ingredientes_usados',
          attributes: ['id', 'orden', 'nombre_comun'],
          through: { attributes: [] }
        }
      ]
    });

    return res.status(201).json({
      ok: true,
      mensaje: `Paso N° ${creado.orden} registrado correctamente.`,
      data: {
        ...creado.toJSON(),
        tiene_evidencia: Boolean(creado.evidencia_nombre_archivo),
        url_evidencia: creado.evidencia_nombre_archivo ? `/api/pasos/${creado.id}/evidencia` : null
      }
    });
  } catch (error) {
    await t.rollback();
    return next(error);
  }
}

async function actualizarPaso(req, res, next) {
  const t = await sequelize.transaction();
  try {
    const paso = await Paso.findByPk(req.params.id, { transaction: t });
    if (!paso) {
      await t.rollback();
      return res.status(404).json({ ok: false, mensaje: 'Paso no encontrado.' });
    }

    let { ingredientes_ids, eliminar_evidencia, ...camposActualizables } = req.body;
    delete camposActualizables.id;
    delete camposActualizables.ficha_id;

    if (typeof ingredientes_ids === 'string') {
      ingredientes_ids = JSON.parse(ingredientes_ids);
    }

    if (req.file) {
      camposActualizables.evidencia_imagen = req.file.buffer;
      camposActualizables.evidencia_nombre_archivo = req.file.originalname;
      camposActualizables.evidencia_tipo_mime = req.file.mimetype;
    } else if (eliminar_evidencia === 'true' || eliminar_evidencia === true) {
      camposActualizables.evidencia_imagen = null;
      camposActualizables.evidencia_nombre_archivo = null;
      camposActualizables.evidencia_tipo_mime = null;
    }

    await paso.update(camposActualizables, { transaction: t });

    if (Array.isArray(ingredientes_ids)) {
      await PasoIngrediente.destroy({
        where: { paso_id: paso.id },
        transaction: t
      });
      for (const ingId of ingredientes_ids) {
        await PasoIngrediente.create(
          {
            ficha_id: paso.ficha_id,
            paso_id: paso.id,
            ficha_ingrediente_id: Number(ingId)
          },
          { transaction: t }
        );
      }
    }

    await t.commit();
    const actualizado = await Paso.findByPk(paso.id, {
      attributes: { exclude: ['evidencia_imagen'] },
      include: [
        {
          model: FichaIngrediente,
          as: 'ingredientes_usados',
          attributes: ['id', 'orden', 'nombre_comun'],
          through: { attributes: [] }
        }
      ]
    });

    return res.json({
      ok: true,
      mensaje: 'Paso actualizado correctamente.',
      data: {
        ...actualizado.toJSON(),
        tiene_evidencia: Boolean(actualizado.evidencia_nombre_archivo),
        url_evidencia: actualizado.evidencia_nombre_archivo ? `/api/pasos/${actualizado.id}/evidencia` : null
      }
    });
  } catch (error) {
    await t.rollback();
    return next(error);
  }
}

async function subirEvidenciaPaso(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Debe adjuntar una imagen en el campo multipart `evidencia` (máx. 5 MB).'
      });
    }

    const paso = await Paso.findByPk(req.params.id);
    if (!paso) {
      return res.status(404).json({ ok: false, mensaje: 'Paso no encontrado.' });
    }

    await paso.update({
      evidencia_imagen: req.file.buffer,
      evidencia_nombre_archivo: req.file.originalname,
      evidencia_tipo_mime: req.file.mimetype
    });

    return res.json({
      ok: true,
      mensaje: 'Evidencia fotográfica guardada correctamente (RF-12).',
      data: {
        paso_id: paso.id,
        evidencia_nombre_archivo: paso.evidencia_nombre_archivo,
        evidencia_tipo_mime: paso.evidencia_tipo_mime,
        tamano_bytes: req.file.size,
        url_evidencia: `/api/pasos/${paso.id}/evidencia`
      }
    });
  } catch (error) {
    return next(error);
  }
}

async function obtenerEvidenciaPaso(req, res, next) {
  try {
    const paso = await Paso.findByPk(req.params.id, {
      attributes: ['id', 'evidencia_imagen', 'evidencia_nombre_archivo', 'evidencia_tipo_mime']
    });

    if (!paso || !paso.evidencia_imagen) {
      return res.status(404).json({
        ok: false,
        mensaje: 'Este paso no tiene una imagen de evidencia registrada.'
      });
    }

    res.setHeader('Content-Type', paso.evidencia_tipo_mime);
    res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(paso.evidencia_nombre_archivo)}"`);
    return res.send(paso.evidencia_imagen);
  } catch (error) {
    return next(error);
  }
}

async function eliminarPaso(req, res, next) {
  const t = await sequelize.transaction();
  try {
    const paso = await Paso.findByPk(req.params.id, { transaction: t });
    if (!paso) {
      await t.rollback();
      return res.status(404).json({ ok: false, mensaje: 'Paso no encontrado.' });
    }

    const fichaId = paso.ficha_id;
    const ordenEliminado = paso.orden;
    await paso.destroy({ transaction: t });

    const restantes = await Paso.findAll({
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
      mensaje: 'Paso eliminado y numeración reordenada correctamente.'
    });
  } catch (error) {
    await t.rollback();
    return next(error);
  }
}

module.exports = {
  listarPasosPorFicha,
  crearPaso,
  actualizarPaso,
  subirEvidenciaPaso,
  obtenerEvidenciaPaso,
  eliminarPaso
};
