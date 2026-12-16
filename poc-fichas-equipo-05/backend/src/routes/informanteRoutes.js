const express = require('express');
const router = express.Router();
const informanteController = require('../controllers/informanteController');

router.get('/', informanteController.listarInformantes);
router.get('/:id', informanteController.obtenerInformante);
router.post('/', informanteController.crearInformante);
router.put('/:id', informanteController.actualizarInformante);

module.exports = router;
