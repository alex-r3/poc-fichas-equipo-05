/**
 * Controlador de Catálogos Maestros (RF-06 y RF-08).
 * Provee endpoints de solo lectura para poblar los desplegables del formulario
 * y filtrar partes utilizadas según el ámbito (ANIMAL / VEGETAL) de la categoría.
 *
 * Referencia: Issue #3 - Endpoints REST de catálogos y filtro dependiente RF-08
 */
const { modelosCatalogos, TODOS_LOS_CATALOGOS } = require('../models/Catalogos');

async function obtenerTodosLosCatalogos(req, res, next) {
  try {
    const resultado = {};
    await Promise.all(
      TODOS_LOS_CATALOGOS.map(async (nombreCatalogo) => {
        const filas = await modelosCatalogos[nombreCatalogo].findAll({
          order: [['orden', 'ASC']]
        });
        resultado[nombreCatalogo] = filas;
      })
    );

    return res.json({
      ok: true,
      total_catalogos: TODOS_LOS_CATALOGOS.length,
      data: resultado
    });
  } catch (error) {
    return next(error);
  }
}

async function obtenerCatalogoPorNombre(req, res, next) {
  try {
    const { nombre } = req.params;
    const { ambito } = req.query;

    const Modelo = modelosCatalogos[nombre];
    if (!Modelo) {
      return res.status(404).json({
        ok: false,
        mensaje: `El catálogo '${nombre}' no existe.`,
        catalogos_disponibles: TODOS_LOS_CATALOGOS
      });
    }

    const where = {};
    if (ambito && (nombre === 'categoria_ingrediente' || nombre === 'parte_utilizada')) {
      const ambitoUpper = ambito.toUpperCase();
      if (!['ANIMAL', 'VEGETAL'].includes(ambitoUpper)) {
        return res.status(400).json({
          ok: false,
          mensaje: "El parámetro 'ambito' debe ser 'ANIMAL' o 'VEGETAL'."
        });
      }
      where.ambito = ambitoUpper;
    }

    const opciones = await Modelo.findAll({
      where,
      order: [['orden', 'ASC']]
    });

    return res.json({
      ok: true,
      catalogo: nombre,
      total: opciones.length,
      data: opciones
    });
  } catch (error) {
    return next(error);
  }
}

async function obtenerPartesPorCategoria(req, res, next) {
  try {
    const categoriaParam = decodeURIComponent(req.params.categoria || '').trim();
    if (!categoriaParam) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Debe especificar el nombre de la categoría.'
      });
    }

    const catEncontrada = await modelosCatalogos.categoria_ingrediente.findOne({
      where: { nombre: categoriaParam }
    });

    // Según trigger fn_validar_parte_por_categoria: texto libre se trata como VEGETAL
    const ambito = catEncontrada ? catEncontrada.ambito : 'VEGETAL';

    const partes = await modelosCatalogos.parte_utilizada.findAll({
      where: { ambito },
      order: [['orden', 'ASC']]
    });

    return res.json({
      ok: true,
      categoria: categoriaParam,
      ambito,
      data: partes
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  obtenerTodosLosCatalogos,
  obtenerCatalogoPorNombre,
  obtenerPartesPorCategoria
};
