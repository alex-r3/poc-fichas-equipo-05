# 05. Conclusiones y Recomendaciones de la Prueba de Concepto

**Proyecto:** Plataforma Digital de Saberes Ancestrales y Repositorio de Información (`EMPOWER2LIV@UTN`)  
**Equipo:** Equipo 05 — Jesús Colta, Pedro Flores, Mateo Gómez, Alexander  
**Alcance evaluado:** Base de datos (`db/`), Backend REST API (`backend/`), Frontend Web (`frontend/`) y documentación técnica (`docs/`)

---

## 1. Resumen ejecutivo

La Prueba de Concepto (PoC) demuestra que es técnica y operativamente viable sustituir el instrumento original en Excel (`Ficha_campo_ingredientes_saberes_territorio_versión_1.xlsx`) por una plataforma web estructurada de extremo a extremo. En la línea base levantada en `01_hallazgos.md`, completar manualmente una ficha en Excel tomaba **23 minutos** y presentaba riesgos de pérdida de integridad por celdas multivalor, listas sin validación bloqueante, referencias posicionales frágiles y duplicación de datos del informante.

La solución implementada resuelve estas deficiencias mediante una arquitectura en tres capas desacopladas:
1. **Capa de datos en PostgreSQL (`esquema: ficha_campo`):** modelo normalizado en Tercera Forma Normal (3FN) con **7 tablas de núcleo**, **28 catálogos maestros (351 opciones)**, **1 vista calculada (`v_ficha_resumen`)** y disparadores de integridad de dominio.
2. **Backend REST API (`backend/`):** servicio desarrollado en **Node.js + Express + Sequelize ORM**, con carga de evidencias fotográficas mediante `multer` y exportación fiel a Excel multihoja mediante `exceljs`.
3. **Frontend Web (`frontend/`):** aplicación en **React + TypeScript + Vite + Tailwind CSS**, migrada íntegramente a **`@glinui/ui@0.1.1`** y **`@glinui/tokens@0.1.1`**, con un asistente guiado de 5 pasos diseñado para reducir el tiempo de entrevista mediante autoguardado, acciones anticipadas y controles táctiles rápidos.

---

## 2. Logros técnicos y funcionales alcanzados

### 2.1 Integridad relacional y reglas de negocio en PostgreSQL
* **Normalización 0FN → 3FN:** se eliminaron los límites fijos de 40 ingredientes y 25 pasos del Excel, se separó la entidad `informante` para evitar redundancia cuando una persona relata varios platos (`RF-15`), y se modelaron relaciones atómicas mediante `ficha_significado`, `disponibilidad_ingrediente` y `paso_ingrediente`.
* **Validación uniforme de catálogos y «Otro» (`RF-06`):** `fn_validar_opciones_catalogo()` valida los valores textuales directamente contra cada catálogo y bloquea guardar literalmente `"Otro"`, exigiendo el valor específico cuando el catálogo admite texto abierto.
* **Reglas de dominio aplicadas en base de datos:**
  * Coherencia animal/vegetal entre `categoria` y `parte_utilizada` (`fn_validar_parte_por_categoria()`, `RF-08`).
  * Exclusividad de `"Todo el año"` frente a períodos o meses específicos (`fn_validar_todo_anio()`, `RF-09`).
  * Protección contra eliminación directa de ingredientes vinculados a pasos (`fn_proteger_ingrediente_en_uso()`, `RF-11`) y borrado en cascada controlado de la ficha completa (`RF-16`).
  * Código autogenerado (`ficha_codigo_seq`, `RF-01`), consentimiento informado obligatorio (`CHECK (consentimiento_informado)`, `RF-14`), motivo condicional de baja preparación (`fn_validar_motivo_frecuencia()`, `RF-04`) y almacenamiento binario de evidencias de hasta 5 MB (`BYTEA`, `RF-12`).
* **Consistencia de métricas (`RF-13`):** la vista `v_ficha_resumen` calcula en tiempo real totales, conteos por disponibilidad y la suma exacta de tiempos por paso (`tiempo_total_pasos_min` / `tiempo_total_pasos_horas`), conservando separado el `tiempo_total_declarado_horas`.

### 2.2 Exposición de servicios y exportación (`backend/`)
* La API bajo `/api` expone módulos dedicados para `/catalogos` (incluyendo `/partes-por-categoria/:categoria`), `/informantes`, `/fichas`, `/fichas/:fichaId/ingredientes`, `/fichas/:fichaId/pasos` (con subida y lectura de imagen en `/:id/evidencia`), `/fichas/:id/resumen` y `/fichas/:id/exportar-excel` (`RF-17`).
* El uso de transacciones y validaciones coherentes con la base de datos impide persistir fichas incompletas, delegando el borrador parcial a la sesión del navegador.

### 2.3 Experiencia de usuario y reducción del tiempo de captura (`frontend/`)
* **Sistema de diseño unificado:** la migración a `@glinui/ui` y `@glinui/tokens` consolidó la interfaz (tema claro/oscuro, `GlassNavbar`, `GlassCard`, `Table`, `Tabs`, `AlertDialog`, `Modal`, `Skeleton`, `Progress`, `Tooltip` y `Toaster`) eliminando estilos manuales duplicados.
* **Acciones anticipadas para agilizar el registro en campo:**
  * **Recuperación de trabajo y memoria territorial:** autoguardado continuo del borrador en `localStorage` y reutilización en un clic de la comunidad, altitud, coordenadas e idioma de la última ficha registrada.
  * **Captura asistida en Paso 1:** obtención automática de coordenadas GPS y altitud mediante `navigator.geolocation`, sugerencia automática de código de informante (`INF-<COMUNIDAD>-<SEQ>`), buscador `Command` de informantes ya registrados y prellenado de comunidad desde sus fichas previas.
  * **Selección veloz de catálogos (`CatalogSelect`):** botones de un toque para catálogos cortos (`<= 4` opciones sin «Otro») y combobox buscable insensible a tildes con creación directa «Usar «...» (Otro)» para listas extensas.
  * **Captura ágil de ingredientes y pasos:** duplicación en un clic para ingredientes y pasos similares, preselección automática cuando una categoría tiene una única `parte_utilizada`, chips de períodos de disponibilidad y duraciones predefinidas en un toque, atajos para vincular ingredientes a pasos, reordenamiento de pasos y carga de fotos por arrastrar y soltar con vista previa inmediata.

---

## 3. Verificación realizada y limitaciones de la PoC

### 3.1 Evidencia verificada en el proyecto
* **Base de datos:** ejecución en PostgreSQL 18 de la suite de pruebas sobre restricciones, triggers, vista `v_ficha_resumen` y borrado en cascada (documentada en `BITACORA_IA.md`, numeral 12).
* **Frontend:** validación estricta de tipos TypeScript y empaquetado de producción mediante `npm run build` (`tsc -b && vite build`), completando con código de salida `0` y `3554` módulos transformados tras la migración a `@glinui/ui`.

### 3.2 Limitaciones y aspectos fuera del alcance de la PoC
1. **Medición empírica en campo pendiente:** aunque el flujo digital elimina las causas de retrabajo y demora detectadas en los 23 minutos de referencia con Excel, aún queda pendiente cronometrar entrevistas reales en comunidad para cuantificar la reducción exacta de tiempo.
2. **Alcance funcional acotado:** conforme a las decisiones de `02_requisitos.md` y `BITACORA_IA.md`, la PoC no incluye autenticación de usuarios, control de roles, bitácora de auditoría sobre eliminaciones ni importación masiva desde hojas Excel previas.
3. **Conectividad intermitente:** el autoguardado en `localStorage` protege el borrador de la ficha activa frente a recargas o cierres accidentales, pero los objetos binarios (`evidenciaFile`) no sobreviven a recargas del navegador y no existe una cola de sincronización offline para múltiples fichas sin conexión.
4. **Pendientes de validación disciplinar con CIGAS:** en `01_hallazgos.md` quedaron identificados ajustes de instrumento sujetos a criterio de los especialistas, como separar `valor_energetico` en género andino y carácter térmico (`H-02`), decidir el uso de `piso_ecologico` (`H-07`), admitir múltiples utensilios/equipos por paso (`H-10`) y depurar roles repetidos (`H-11`).

---

## 4. Recomendaciones para la etapa productiva

1. **Prueba piloto en territorio:** realizar una jornada de validación con investigadores usando tabletas o teléfonos en condiciones reales de campo para medir el tiempo promedio de captura frente a la línea base de 23 minutos y ajustar atajos o etiquetas según retroalimentación directa.
2. **Cierre de definiciones con CIGAS:** resolver los hallazgos abiertos (`H-02`, `H-07`, `H-10`, `H-11`) y confirmar la política de auditoría para `RF-16` (borrado lógico vs. físico) antes de congelar el esquema productivo.
3. **Capacidad offline real (PWA) y almacenamiento multimedia:** incorporar Service Workers e IndexedDB para almacenar temporalmente múltiples fichas e imágenes sin conexión, y evaluar migrar `evidencia_imagen` desde `BYTEA` en PostgreSQL hacia almacenamiento de objetos (S3/MinIO) cuando crezca el volumen histórico de fotografías.
4. **Seguridad y pruebas automatizadas integradas:** añadir autenticación institucional, control de acceso por rol y una suite automatizada de pruebas de integración (`backend` + `PostgreSQL`) y extremo a extremo (`Playwright` en `frontend`) dentro del flujo de integración continua.
