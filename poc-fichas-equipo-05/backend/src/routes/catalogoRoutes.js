const express = require('express');
const router = express.Router();
const catalogoController = require('../controllers/catalogoController');

router.get('/', catalogoController.obtenerTodosLosCatalogos);
router.get('/partes-por-categoria/:categoria', catalogoController.obtenerPartesPorCategoria);
router.get('/:nombre', catalogoController.obtenerCatalogoPorNombre);

module.exports = router;
