/**
 * Middleware global de manejo de errores.
 * Traduce los errores nativos de PostgreSQL (disparadores de validación RF-06,
 * RF-08, RF-09, restricciones CHECK, claves foráneas RF-11 y unicidad)
 * y errores de Multer/Sequelize en respuestas HTTP JSON claras y estructuradas.
 *
 * Referencia: Issue #6 - Middleware de errores PostgreSQL/Sequelize y CRUD de Informantes
 */
function errorHandler(err, req, res, next) {
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      ok: false,
      codigo_error: 'ARCHIVO_DEMASIADO_GRANDE',
      mensaje: 'La imagen de evidencia supera el límite máximo permitido de 5 MB (RF-12).'
    });
  }

  if (err.message && err.message.includes('Solo se permiten archivos de imagen')) {
    return res.status(400).json({
      ok: false,
      codigo_error: 'TIPO_MIME_INVALIDO',
      mensaje: err.message
    });
  }

  const pgError = err.original || err.parent || err;
  const sqlState = pgError.code;

  // 23514: check_violation o RAISE EXCEPTION desde triggers (fn_validar_opciones_catalogo, etc.)
  if (sqlState === '23514') {
    return res.status(400).json({
      ok: false,
      codigo_error: 'VALIDACION_REGLA_NEGOCIO',
      mensaje: pgError.message,
      detalle: pgError.hint || pgError.detail || null,
      restriccion: pgError.constraint || null
    });
  }

  // 23505: unique_violation
  if (sqlState === '23505') {
    return res.status(409).json({
      ok: false,
      codigo_error: 'REGISTRO_DUPLICADO',
      mensaje: 'Ya existe un registro con el mismo identificador o valor único.',
      detalle: pgError.detail || null
    });
  }

  // 23503: foreign_key_violation (ej. borrar ingrediente usado en paso RF-11)
  if (sqlState === '23503') {
    const esIngredienteEnPaso = pgError.constraint === 'fk_paso_ingrediente_ingrediente';
    return res.status(409).json({
      ok: false,
      codigo_error: esIngredienteEnPaso ? 'INGREDIENTE_EN_USO_EN_PASO' : 'REFERENCIA_RELACIONAL',
      mensaje: esIngredienteEnPaso
        ? 'No se puede eliminar el ingrediente porque está vinculado a uno o más pasos de preparación (RF-11). Desvincúlelo primero o confirme su eliminación forzada.'
        : 'Operación rechazada por integridad referencial en la base de datos.',
      detalle: pgError.detail || null
    });
  }

  // 23502: not_null_violation
  if (sqlState === '23502') {
    return res.status(400).json({
      ok: false,
      codigo_error: 'CAMPO_OBLIGATORIO_FALTANTE',
      mensaje: `El campo obligatorio '${pgError.column}' no puede ser nulo.`
    });
  }

  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({
      ok: false,
      codigo_error: 'VALIDACION_MODELO',
      mensaje: 'Uno o más campos no cumplen con el formato esperado.',
      errores: err.errors.map((e) => ({ campo: e.path, mensaje: e.message }))
    });
  }

  console.error('[Error no controlado]:', err);
  return res.status(err.status || 500).json({
    ok: false,
    codigo_error: 'ERROR_INTERNO_SERVIDOR',
    mensaje: err.message || 'Ocurrió un error interno inesperado en el servidor.'
  });
}

module.exports = errorHandler;
