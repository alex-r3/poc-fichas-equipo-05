const express = require('express');
const router = express.Router();
const fichaController = require('../controllers/fichaController');

router.get('/', fichaController.listarFichas);
router.get('/:id', fichaController.obtenerFicha);
router.post('/', fichaController.crearFicha);
router.put('/:id', fichaController.actualizarFicha);
router.delete('/:id', fichaController.eliminarFicha);

module.exports = router;
