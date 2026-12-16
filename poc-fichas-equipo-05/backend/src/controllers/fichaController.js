/**
 * Controlador principal de Fichas de Campo (RF-01 a RF-06, RF-14, RF-15, RF-16).
 * Gestiona creación transaccional (informante + ficha + significados + ingredientes + pasos),
 * listado con filtros por comunidad/plato, consulta detallada, edición y borrado en cascada.
 *
 * Referencias:
 *  - Issue #7: Creación y lectura completa de Fichas con código automático (RF-01..RF-05, RF-14)
 *  - Issue #8: Actualización transaccional y eliminación en cascada de Fichas (RF-15, RF-16)
 */
const { Op } = require('sequelize');
const {
  sequelize,
  Informante,
  Ficha,
  FichaSignificado,
  FichaIngrediente,
  DisponibilidadIngrediente,
  Paso,
  PasoIngrediente
} = require('../models');

async function cargarFichaCompleta(fichaId, transaction = null) {
  const ficha = await Ficha.findByPk(fichaId, {
    transaction,
    include: [
      { model: Informante, as: 'informante' },
      {
        model: FichaSignificado,
        as: 'significados',
        separate: true,
        order: [['orden', 'ASC']]
      },
      {
        model: FichaIngrediente,
        as: 'ingredientes',
        separate: true,
        order: [['orden', 'ASC']],
        include: [
          {
            model: DisponibilidadIngrediente,
            as: 'disponibilidades'
          }
        ]
      },
      {
        model: Paso,
        as: 'pasos',
        separate: true,
        order: [['orden', 'ASC']],
        attributes: {
          exclude: ['evidencia_imagen']
        },
        include: [
          {
            model: FichaIngrediente,
            as: 'ingredientes_usados',
            attributes: ['id', 'orden', 'nombre_comun'],
            through: { attributes: [] }
          }
        ]
      }
    ]
  });

  if (!ficha) return null;

  const json = ficha.toJSON();
  json.pasos = (json.pasos || []).map((p) => ({
    ...p,
    tiene_evidencia: Boolean(p.evidencia_nombre_archivo),
    url_evidencia: p.evidencia_nombre_archivo ? `/api/pasos/${p.id}/evidencia` : null
  }));
  return json;
}

async function listarFichas(req, res, next) {
  try {
    const { comunidad, plato } = req.query;
    const where = {};

    if (comunidad) {
      where.comunidad = comunidad;
    }
    if (plato) {
      where.nombre_comun_plato = { [Op.iLike]: `%${plato.trim()}%` };
    }

    const fichas = await Ficha.findAll({
      where,
      order: [['id', 'DESC']],
      include: [
        { model: Informante, as: 'informante' },
        {
          model: FichaSignificado,
          as: 'significados',
          separate: true,
          order: [['orden', 'ASC']]
        }
      ]
    });

    return res.json({
      ok: true,
      total: fichas.length,
      data: fichas
    });
  } catch (error) {
    return next(error);
  }
}

async function obtenerFicha(req, res, next) {
  try {
    const { id } = req.params;
    let fichaId = Number(id);

    if (Number.isNaN(fichaId)) {
      const porCodigo = await Ficha.findOne({ where: { codigo: id.toUpperCase() } });
      if (!porCodigo) {
        return res.status(404).json({ ok: false, mensaje: `No existe la ficha '${id}'.` });
      }
      fichaId = porCodigo.id;
    }

    const fichaCompleta = await cargarFichaCompleta(fichaId);
    if (!fichaCompleta) {
      return res.status(404).json({ ok: false, mensaje: 'Ficha no encontrada.' });
    }

    return res.json({ ok: true, data: fichaCompleta });
  } catch (error) {
    return next(error);
  }
}

async function crearFicha(req, res, next) {
  const t = await sequelize.transaction();
  try {
    const {
      informante_id,
      informante,
      significados = [],
      ingredientes = [],
      pasos = [],
      ...datosFicha
    } = req.body;

    let idInformanteFinal = informante_id;
    if (!idInformanteFinal) {
      if (!informante || !informante.codigo) {
        await t.rollback();
        return res.status(400).json({
          ok: false,
          mensaje: 'Debe proporcionar `informante_id` o el objeto `informante` con su código (RF-03).'
        });
      }
      const [regInformante] = await Informante.findOrCreate({
        where: { codigo: informante.codigo.trim() },
        defaults: {
          rango_edad: informante.rango_edad,
          sexo: informante.sexo,
          rol_comunidad: informante.rol_comunidad
        },
        transaction: t
      });
      idInformanteFinal = regInformante.id;
    }

    delete datosFicha.codigo;
    const nuevaFicha = await Ficha.create(
      {
        ...datosFicha,
        informante_id: idInformanteFinal
      },
      { transaction: t }
    );

    if (Array.isArray(significados) && significados.length > 0) {
      if (significados.length > 3) {
        await t.rollback();
        return res.status(400).json({
          ok: false,
          mensaje: 'Una ficha admite como máximo 3 significados (RF-05).'
        });
      }
      for (let idx = 0; idx < significados.length; idx++) {
        const item = significados[idx];
        const textoSig = typeof item === 'string' ? item : item.significado;
        const ordenSig = typeof item === 'object' && item.orden ? item.orden : idx + 1;
        await FichaSignificado.create(
          {
            ficha_id: nuevaFicha.id,
            orden: ordenSig,
            significado: textoSig
          },
          { transaction: t }
        );
      }
    }

    const mapaIngredientesPorOrden = new Map();
    for (let idx = 0; idx < ingredientes.length; idx++) {
      const ing = ingredientes[idx];
      const { disponibilidades = [], ...camposIng } = ing;
      const ordenAsignado = camposIng.orden || idx + 1;

      const ingCreado = await FichaIngrediente.create(
        {
          ...camposIng,
          ficha_id: nuevaFicha.id,
          orden: ordenAsignado
        },
        { transaction: t }
      );
      mapaIngredientesPorOrden.set(ordenAsignado, ingCreado.id);

      for (const periodo of disponibilidades) {
        await DisponibilidadIngrediente.create(
          {
            ficha_ingrediente_id: ingCreado.id,
            periodo
          },
          { transaction: t }
        );
      }
    }

    for (let idx = 0; idx < pasos.length; idx++) {
      const pasoData = pasos[idx];
      const { ingredientes_ordenes = [], ingredientes_ids = [], ...camposPaso } = pasoData;
      const ordenPaso = camposPaso.orden || idx + 1;

      const pasoCreado = await Paso.create(
        {
          ...camposPaso,
          ficha_id: nuevaFicha.id,
          orden: ordenPaso
        },
        { transaction: t }
      );

      const idsVincular = new Set(ingredientes_ids);
      for (const ordIng of ingredientes_ordenes) {
        if (mapaIngredientesPorOrden.has(ordIng)) {
          idsVincular.add(mapaIngredientesPorOrden.get(ordIng));
        }
      }

      for (const ingId of idsVincular) {
        await PasoIngrediente.create(
          {
            ficha_id: nuevaFicha.id,
            paso_id: pasoCreado.id,
            ficha_ingrediente_id: ingId
          },
          { transaction: t }
        );
      }
    }

    await t.commit();
    const fichaCompleta = await cargarFichaCompleta(nuevaFicha.id);

    return res.status(201).json({
      ok: true,
      mensaje: `Ficha ${fichaCompleta.codigo} registrada correctamente.`,
      data: fichaCompleta
    });
  } catch (error) {
    await t.rollback();
    return next(error);
  }
}

async function actualizarFicha(req, res, next) {
  const t = await sequelize.transaction();
  try {
    const ficha = await Ficha.findByPk(req.params.id, { transaction: t });
    if (!ficha) {
      await t.rollback();
      return res.status(404).json({ ok: false, mensaje: 'Ficha no encontrada.' });
    }

    const { informante, significados, ...camposActualizables } = req.body;
    delete camposActualizables.id;
    delete camposActualizables.codigo;

    if (informante && typeof informante === 'object') {
      const regInformante = await Informante.findByPk(ficha.informante_id, { transaction: t });
      if (regInformante) {
        await regInformante.update(
          {
            ...(informante.rango_edad !== undefined && { rango_edad: informante.rango_edad }),
            ...(informante.sexo !== undefined && { sexo: informante.sexo }),
            ...(informante.rol_comunidad !== undefined && { rol_comunidad: informante.rol_comunidad })
          },
          { transaction: t }
        );
      }
    }

    await ficha.update(camposActualizables, { transaction: t });

    if (Array.isArray(significados)) {
      if (significados.length > 3) {
        await t.rollback();
        return res.status(400).json({
          ok: false,
          mensaje: 'Una ficha admite como máximo 3 significados (RF-05).'
        });
      }
      await FichaSignificado.destroy({ where: { ficha_id: ficha.id }, transaction: t });
      for (let idx = 0; idx < significados.length; idx++) {
        const item = significados[idx];
        const textoSig = typeof item === 'string' ? item : item.significado;
        const ordenSig = typeof item === 'object' && item.orden ? item.orden : idx + 1;
        await FichaSignificado.create(
          {
            ficha_id: ficha.id,
            orden: ordenSig,
            significado: textoSig
          },
          { transaction: t }
        );
      }
    }

    await t.commit();
    const fichaActualizada = await cargarFichaCompleta(ficha.id);

    return res.json({
      ok: true,
      mensaje: `Ficha ${fichaActualizada.codigo} actualizada correctamente.`,
      data: fichaActualizada
    });
  } catch (error) {
    await t.rollback();
    return next(error);
  }
}

async function eliminarFicha(req, res, next) {
  try {
    const { confirmar } = req.query;
    if (confirmar !== 'true') {
      return res.status(400).json({
        ok: false,
        codigo_error: 'CONFIRMACION_REQUERIDA',
        mensaje: 'Para eliminar la ficha completa y todos sus registros asociados debe confirmar con ?confirmar=true (RF-16).'
      });
    }

    const ficha = await Ficha.findByPk(req.params.id);
    if (!ficha) {
      return res.status(404).json({ ok: false, mensaje: 'Ficha no encontrada.' });
    }

    const codigoEliminado = ficha.codigo;
    await ficha.destroy();

    return res.json({
      ok: true,
      mensaje: `La ficha ${codigoEliminado} y todos sus ingredientes, pasos y evidencias han sido eliminados.`
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listarFichas,
  obtenerFicha,
  crearFicha,
  actualizarFicha,
  eliminarFicha,
  cargarFichaCompleta
};
