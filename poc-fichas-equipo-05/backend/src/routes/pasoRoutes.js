const express = require('express');
const router = express.Router({ mergeParams: true });
const pasoController = require('../controllers/pasoController');
const uploadEvidencia = require('../middlewares/uploadEvidencia');

router.get('/', pasoController.listarPasosPorFicha);
router.post('/', uploadEvidencia.single('evidencia'), pasoController.crearPaso);
router.put('/:id', uploadEvidencia.single('evidencia'), pasoController.actualizarPaso);
router.delete('/:id', pasoController.eliminarPaso);
router.post('/:id/evidencia', uploadEvidencia.single('evidencia'), pasoController.subirEvidenciaPaso);
router.get('/:id/evidencia', pasoController.obtenerEvidenciaPaso);

module.exports = router;
