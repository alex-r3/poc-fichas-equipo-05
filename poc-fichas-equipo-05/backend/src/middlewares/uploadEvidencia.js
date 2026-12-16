/**
 * Configuración de Multer en memoria para subir imágenes de evidencia por paso (RF-12).
 * Restricciones del esquema PostgreSQL (`ck_paso_evidencia_mime` y `ck_paso_evidencia_tamano`):
 *  - Tipo MIME: `image/*`
 *  - Tamaño máximo: 5 MB (5 242 880 bytes)
 *
 * Referencia: Issue #10 - CRUD de Pasos, vínculos N:M con ingredientes y carga de evidencia BYTEA
 */
const multer = require('multer');

const MAX_BYTES = Number(process.env.MAX_EVIDENCE_SIZE_BYTES) || 5 * 1024 * 1024; // 5 MB

const storage = multer.memoryStorage();

function fileFilter(req, file, cb) {
  if (!file.mimetype || !file.mimetype.startsWith('image/')) {
    return cb(new Error('Solo se permiten archivos de imagen (image/jpeg, image/png, image/webp, etc.) para la evidencia del paso (RF-12).'), false);
  }
  return cb(null, true);
}

const uploadEvidencia = multer({
  storage,
  limits: {
    fileSize: MAX_BYTES
  },
  fileFilter
});

module.exports = uploadEvidencia;
