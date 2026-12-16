const express = require('express');
const router = express.Router({ mergeParams: true });
const ingredienteController = require('../controllers/ingredienteController');

router.get('/', ingredienteController.listarIngredientesPorFicha);
router.post('/', ingredienteController.agregarIngrediente);
router.put('/:id', ingredienteController.actualizarIngrediente);
router.delete('/:id', ingredienteController.eliminarIngrediente);

module.exports = router;
