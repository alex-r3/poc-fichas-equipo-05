/**
 * Enrutador principal de la API REST (`/api`).
 * Agrupa todos los módulos funcionales de la PoC (RF-01 a RF-17).
 *
 * Referencia: Issue #12 - Ensamblaje principal de Express, rutas REST y documentación
 */
const express = require('express');
const router = express.Router();

const catalogoRoutes = require('./catalogoRoutes');
const informanteRoutes = require('./informanteRoutes');
const fichaRoutes = require('./fichaRoutes');
const ingredienteRoutes = require('./ingredienteRoutes');
const pasoRoutes = require('./pasoRoutes');
const resumenExcelController = require('../controllers/resumenExcelController');

router.get('/health', (req, res) => {
  res.json({
    ok: true,
    servicio: 'API PoC Fichas de Campo - Saberes Ancestrales (UTN)',
    timestamp: new Date().toISOString()
  });
});

router.use('/catalogos', catalogoRoutes);
router.use('/informantes', informanteRoutes);
router.use('/fichas', fichaRoutes);

router.use('/fichas/:fichaId/ingredientes', ingredienteRoutes);
router.use('/fichas/:fichaId/pasos', pasoRoutes);
router.get('/fichas/:id/resumen', resumenExcelController.obtenerResumenFicha);
router.get('/fichas/:id/exportar-excel', resumenExcelController.exportarFichaExcel);

router.use('/ingredientes', ingredienteRoutes);
router.use('/pasos', pasoRoutes);

module.exports = router;
