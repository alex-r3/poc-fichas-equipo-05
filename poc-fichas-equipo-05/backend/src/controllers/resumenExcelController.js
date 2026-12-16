/**
 * Controlador de Resumen Automático (RF-13) y Exportación a Excel (RF-17).
 *
 * Referencia: Issue #11 - Consulta de vista `v_ficha_resumen` (RF-13) y exportación Excel 4 hojas (RF-17)
 */
const ExcelJS = require('exceljs');
const { QueryTypes } = require('sequelize');
const { sequelize, DB_SCHEMA } = require('../config/database');
const { cargarFichaCompleta } = require('./fichaController');

async function obtenerResumenFicha(req, res, next) {
  try {
    const fichaId = Number(req.params.id);
    const filas = await sequelize.query(
      `SELECT * FROM ${DB_SCHEMA}.v_ficha_resumen WHERE ficha_id = :fichaId;`,
      {
        replacements: { fichaId },
        type: QueryTypes.SELECT
      }
    );

    if (!filas || filas.length === 0) {
      return res.status(404).json({ ok: false, mensaje: 'Resumen no encontrado para la ficha indicada.' });
    }

    const resumen = filas[0];
    const diffHoras = Math.abs(
      Number(resumen.tiempo_total_pasos_horas) - Number(resumen.tiempo_total_declarado_horas)
    );

    return res.json({
      ok: true,
      data: {
        ...resumen,
        coincide_tiempo_declarado: diffHoras <= 0.05,
        aviso_tiempo:
          diffHoras > 0.05
            ? `El tiempo calculado por pasos (${resumen.tiempo_total_pasos_horas} h) difiere del tiempo manual declarado (${resumen.tiempo_total_declarado_horas} h).`
            : null
      }
    });
  } catch (error) {
    return next(error);
  }
}

async function exportarFichaExcel(req, res, next) {
  try {
    const fichaId = Number(req.params.id);
    const ficha = await cargarFichaCompleta(fichaId);

    if (!ficha) {
      return res.status(404).json({ ok: false, mensaje: 'Ficha no encontrada.' });
    }

    const [resumen] = await sequelize.query(
      `SELECT * FROM ${DB_SCHEMA}.v_ficha_resumen WHERE ficha_id = :fichaId;`,
      {
        replacements: { fichaId },
        type: QueryTypes.SELECT
      }
    );

    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Plataforma Saberes Ancestrales - EMPOWER2LIV@UTN';
    workbook.created = new Date();

    const estiloEncabezado = {
      font: { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 },
      fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2E5B44' } },
      alignment: { vertical: 'middle', horizontal: 'left', wrapText: true }
    };

    // HOJA 1: 1_Datos_generales
    const ws1 = workbook.addWorksheet('1_Datos_generales');
    ws1.columns = [
      { header: 'Sección / Campo', key: 'campo', width: 42 },
      { header: 'Valor Registrado', key: 'valor', width: 55 }
    ];
    ws1.getRow(1).eachCell((c) => Object.assign(c, estiloEncabezado));

    const sig1 = ficha.significados.find((s) => s.orden === 1)?.significado || '—';
    const sig2 = ficha.significados.find((s) => s.orden === 2)?.significado || '—';
    const sig3 = ficha.significados.find((s) => s.orden === 3)?.significado || '—';

    const filasHoja1 = [
      ['Código de ficha (RF-01)', ficha.codigo],
      ['Consentimiento informado (RF-14)', ficha.consentimiento_informado ? 'Sí (Aceptado)' : 'No'],
      ['Fecha de registro', ficha.fecha_registro],
      ['Comunidad', ficha.comunidad],
      ['Coordenadas GPS (Latitud, Longitud)', ficha.latitud && ficha.longitud ? `${ficha.latitud}, ${ficha.longitud}` : 'No registradas'],
      ['Altitud (m s. n. m.)', Number(ficha.altitud_msnm)],
      ['Código del informante', ficha.informante?.codigo || '—'],
      ['Rango de edad del informante', ficha.informante?.rango_edad || '—'],
      ['Sexo del informante', ficha.informante?.sexo || '—'],
      ['Rol en la comunidad', ficha.informante?.rol_comunidad || '—'],
      ['Idioma de la entrevista', ficha.idioma_entrevista],
      ['Años preparando el plato', Number(ficha.anios_preparando)],
      ['¿De quién aprendió?', ficha.aprendio_de],
      ['Relato del aprendizaje', ficha.relato_aprendizaje || '—'],
      ['Nombre común del plato', ficha.nombre_comun_plato],
      ['Nombre en lengua local / kichwa', ficha.nombre_lengua_local],
      ['Tipo de plato', ficha.tipo_plato],
      ['Ocasión principal', ficha.ocasion_principal],
      ['Frecuencia de preparación', ficha.frecuencia],
      ['Motivo (si ya casi no se prepara)', ficha.frecuencia_motivo || '—'],
      ['Tiempo total declarado (horas)', Number(ficha.tiempo_total_horas)],
      ['¿Quién lo prepara actualmente?', ficha.quien_prepara_actual],
      ['Primer significado (principal)', sig1],
      ['Segundo significado', sig2],
      ['Tercer significado', sig3],
      ['¿Cómo se come?', ficha.como_come || '—'],
      ['¿Cómo se sirve?', ficha.como_sirve || '—'],
      ['Orden de servicio', ficha.orden_servicio || '—'],
      ['Comida del día', ficha.comida_dia || '—']
    ];
    filasHoja1.forEach((fila) => ws1.addRow({ campo: fila[0], valor: fila[1] }));

    // HOJA 2: 2_Ingredientes
    const ws2 = workbook.addWorksheet('2_Ingredientes');
    ws2.columns = [
      { header: 'N°', key: 'orden', width: 6 },
      { header: 'Nombre común', key: 'nombre_comun', width: 24 },
      { header: 'Nombre local / kichwa', key: 'nombre_local', width: 22 },
      { header: 'Nombre científico', key: 'nombre_cientifico', width: 24 },
      { header: 'Categoría', key: 'categoria', width: 22 },
      { header: 'Valor energético', key: 'valor_energetico', width: 16 },
      { header: 'Parte utilizada', key: 'parte_utilizada', width: 22 },
      { header: 'Unidad', key: 'unidad', width: 18 },
      { header: 'Cantidad', key: 'cantidad', width: 16 },
      { header: 'Procesamiento previo', key: 'procesamiento_previo', width: 22 },
      { header: '¿Indispensable?', key: 'es_indispensable', width: 15 },
      { header: 'Forma de obtención', key: 'obtencion', width: 22 },
      { header: 'Meses / períodos disponibles', key: 'disponibilidades', width: 36 },
      { header: 'Disponibilidad actual', key: 'disponibilidad_actual', width: 22 }
    ];
    ws2.getRow(1).eachCell((c) => Object.assign(c, estiloEncabezado));

    for (const ing of ficha.ingredientes || []) {
      const periodosTxt = (ing.disponibilidades || []).map((d) => d.periodo).join(', ') || '—';
      ws2.addRow({
        orden: ing.orden,
        nombre_comun: ing.nombre_comun,
        nombre_local: ing.nombre_local || '—',
        nombre_cientifico: ing.nombre_cientifico || '—',
        categoria: ing.categoria,
        valor_energetico: ing.valor_energetico || '—',
        parte_utilizada: ing.parte_utilizada,
        unidad: ing.unidad,
        cantidad: ing.cantidad,
        procesamiento_previo: ing.procesamiento_previo,
        es_indispensable: ing.es_indispensable ? 'Sí' : 'No',
        obtencion: ing.obtencion,
        disponibilidades: periodosTxt,
        disponibilidad_actual: ing.disponibilidad_actual
      });
    }

    // HOJA 3: 3_Preparacion
    const ws3 = workbook.addWorksheet('3_Preparacion');
    ws3.columns = [
      { header: 'N° Paso', key: 'orden', width: 9 },
      { header: 'Descripción del paso', key: 'descripcion', width: 42 },
      { header: 'Ingredientes que intervienen (N°)', key: 'ingredientes', width: 28 },
      { header: 'Técnica culinaria', key: 'tecnica_culinaria', width: 22 },
      { header: 'Técnica culinaria local', key: 'tecnica_local', width: 26 },
      { header: 'Utensilio', key: 'utensilio', width: 20 },
      { header: 'Equipo', key: 'equipo', width: 20 },
      { header: 'Tiempo (min)', key: 'tiempo_min', width: 14 },
      { header: 'Responsable', key: 'responsable', width: 18 },
      { header: 'Gesto ritual / regla', key: 'gesto_ritual', width: 30 },
      { header: 'Evidencia fotográfica', key: 'evidencia', width: 26 }
    ];
    ws3.getRow(1).eachCell((c) => Object.assign(c, estiloEncabezado));

    for (const paso of ficha.pasos || []) {
      const ingsTxt =
        (paso.ingredientes_usados || [])
          .map((i) => `${i.orden} (${i.nombre_comun})`)
          .join(', ') || '—';
      ws3.addRow({
        orden: paso.orden,
        descripcion: paso.descripcion,
        ingredientes: ingsTxt,
        tecnica_culinaria: paso.tecnica_culinaria,
        tecnica_local: paso.tecnica_local || '—',
        utensilio: paso.utensilio,
        equipo: paso.equipo,
        tiempo_min: Number(paso.tiempo_min),
        responsable: paso.responsable,
        gesto_ritual: paso.gesto_ritual || '—',
        evidencia: paso.evidencia_nombre_archivo || 'Sin imagen'
      });
    }

    // HOJA 4: 4_Resumen
    const ws4 = workbook.addWorksheet('4_Resumen');
    ws4.columns = [
      { header: 'Indicador (Vista v_ficha_resumen)', key: 'indicador', width: 45 },
      { header: 'Valor Calculado', key: 'valor', width: 30 }
    ];
    ws4.getRow(1).eachCell((c) => Object.assign(c, estiloEncabezado));

    const filasHoja4 = [
      ['Código de ficha', resumen.codigo],
      ['Fecha de registro', resumen.fecha_registro],
      ['Plato tradicional', resumen.plato],
      ['Comunidad', resumen.comunidad],
      ['Significado principal', resumen.significado_principal],
      ['Total de ingredientes registrados', Number(resumen.total_ingredientes)],
      ['Ingredientes indispensables', Number(resumen.ingredientes_indispensables)],
      ['Disponibilidad: Abundante', Number(resumen.disp_abundante)],
      ['Disponibilidad: Suficiente', Number(resumen.disp_suficiente)],
      ['Disponibilidad: Escasa', Number(resumen.disp_escasa)],
      ['Disponibilidad: Muy escasa / en riesgo', Number(resumen.disp_muy_escasa_en_riesgo)],
      ['Disponibilidad: Ya no se encuentra', Number(resumen.disp_ya_no_se_encuentra)],
      ['Pasos de preparación registrados', Number(resumen.pasos_registrados)],
      ['Tiempo total calculado por pasos (minutos)', Number(resumen.tiempo_total_pasos_min)],
      ['Tiempo total calculado por pasos (horas)', Number(resumen.tiempo_total_pasos_horas)],
      ['Tiempo total manual declarado (horas)', Number(resumen.tiempo_total_declarado_horas)]
    ];
    filasHoja4.forEach((fila) => ws4.addRow({ indicador: fila[0], valor: fila[1] }));

    const nombreArchivo = `Ficha_${ficha.codigo}_${ficha.nombre_comun_plato.replace(/[^a-zA-Z0-9_-]/g, '_')}.xlsx`;
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader('Content-Disposition', `attachment; filename="${nombreArchivo}"`);

    await workbook.xlsx.write(res);
    return res.end();
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  obtenerResumenFicha,
  exportarFichaExcel
};
