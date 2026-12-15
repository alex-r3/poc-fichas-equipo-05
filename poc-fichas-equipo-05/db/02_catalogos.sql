-- =====================================================================
-- PoC: registro digital de fichas de campo
-- "Ingredientes, saberes y territorio de un plato tradicional andino"
-- ---------------------------------------------------------------------
-- Script 02: carga inicial de catálogos (28 catálogos, 351 opciones)
-- Fuente: hoja "Listas" de Ficha_campo_ingredientes_saberes_territorio_versión 1.xlsx
-- Se ejecuta DESPUÉS de 01_esquema.sql:
--   psql -U postgres -d poc_fichas -v ON_ERROR_STOP=1 -f db/02_catalogos.sql
--
-- RF-06: los catálogos son fijos (los carga el equipo) y alimentan las
-- listas desplegables. En las tablas de núcleo el valor elegido se
-- guarda como TEXTO; si la opción elegida es «Otro (escriba cuál)» se
-- guarda el texto escrito por la persona en el mismo campo.
-- =====================================================================

BEGIN;
SET client_encoding TO 'UTF8';
SET search_path TO ficha_campo, public;

-- ---------------------------------------------------------------------
-- Catálogos simples: (nombre, orden, es_otro)
-- es_otro = TRUE solo para la opción «Otro» / «Otro (escriba cuál)».
-- ---------------------------------------------------------------------

-- Listas!B: Comunidad (6 opciones)
INSERT INTO comunidad (nombre, orden, es_otro) VALUES
    ('Angochagua', 1, FALSE),
    ('Cochas', 2, FALSE),
    ('El Chilco', 3, FALSE),
    ('La Magdalena', 4, FALSE),
    ('La Rinconada', 5, FALSE),
    ('Zuleta', 6, FALSE);

-- Listas!C: Sexo (3 opciones)
-- Nota: «Otro / prefiere no decir» es una opción cerrada, no lleva texto libre.
INSERT INTO sexo (nombre, orden, es_otro) VALUES
    ('Mujer', 1, FALSE),
    ('Hombre', 2, FALSE),
    ('Otro / prefiere no decir', 3, FALSE);

-- Listas!E: Rol (9 opciones)
INSERT INTO rol_comunidad (nombre, orden, es_otro) VALUES
    ('Cocinera/o del hogar', 1, FALSE),
    ('Abuela/o – sabia/o', 2, FALSE),
    ('Prioste / organizador de fiesta', 3, FALSE),
    ('Yachak / curandera/o', 4, FALSE),
    ('Agricultor/a', 5, FALSE),
    ('Comerciante', 6, FALSE),
    ('Mama cocinera', 7, FALSE),
    ('Taita cocinero', 8, FALSE),
    ('Otro', 9, TRUE);

-- Listas!F: Idioma (4 opciones)
INSERT INTO idioma (nombre, orden, es_otro) VALUES
    ('Kichwa', 1, FALSE),
    ('Español', 2, FALSE),
    ('Kichwa y español', 3, FALSE),
    ('Otro', 4, TRUE);

-- Listas!G: Aprendio (10 opciones)
INSERT INTO fuente_aprendizaje (nombre, orden, es_otro) VALUES
    ('Padres (madre / padre)', 1, FALSE),
    ('Abuelos o bisabuelos', 2, FALSE),
    ('Tías o tíos', 3, FALSE),
    ('Hermanos o primos', 4, FALSE),
    ('Familia política (suegros, cuñados, cónyuge)', 5, FALSE),
    ('Persona mayor de la comunidad', 6, FALSE),
    ('Cocinera/o tradicional', 7, FALSE),
    ('Amiga/o o vecina/o', 8, FALSE),
    ('Aprendió observando o practicando por cuenta propia', 9, FALSE),
    ('No recuerda', 10, FALSE);

-- Listas!I: TipoPlato (8 opciones)
INSERT INTO tipo_plato (nombre, orden, es_otro) VALUES
    ('Sopa / locro', 1, FALSE),
    ('Colada / mazamorra', 2, FALSE),
    ('Bebida / chicha', 3, FALSE),
    ('Plato principal', 4, FALSE),
    ('Acompañante (mote, tostado…)', 5, FALSE),
    ('Pan / masa', 6, FALSE),
    ('Postre / dulce', 7, FALSE),
    ('Otro', 8, TRUE);

-- Listas!J: Ocasion (20 opciones)
INSERT INTO ocasion (nombre, orden, es_otro) VALUES
    ('Kuya Raymi', 1, FALSE),
    ('Capac Raymi', 2, FALSE),
    ('Pawkar Raymi', 3, FALSE),
    ('Inti Raymi', 4, FALSE),
    ('Difuntos (Aya Markay)', 5, FALSE),
    ('Semana Santa', 6, FALSE),
    ('Navidad', 7, FALSE),
    ('Fiesta patronal', 8, FALSE),
    ('Minga', 9, FALSE),
    ('Trabajo comunitario', 10, FALSE),
    ('Pedida de mano', 11, FALSE),
    ('Matrimonio', 12, FALSE),
    ('Bautizo / nacimiento', 13, FALSE),
    ('Velorio / funeral', 14, FALSE),
    ('Posparto', 15, FALSE),
    ('Enfermedad / curación', 16, FALSE),
    ('Visita / hospitalidad', 17, FALSE),
    ('Cotidiano', 18, FALSE),
    ('Para todas las ocasiones', 19, FALSE),
    ('Otro', 20, TRUE);

-- Listas!K: Frecuencia (6 opciones)
INSERT INTO frecuencia_preparacion (nombre, orden, es_otro) VALUES
    ('Diaria', 1, FALSE),
    ('Semanal', 2, FALSE),
    ('Mensual', 3, FALSE),
    ('Solo en fiestas / ocasiones', 4, FALSE),
    ('Una vez al año', 5, FALSE),
    ('Ya casi no se prepara', 6, FALSE);

-- Listas!L: Significado (8 opciones)
INSERT INTO significado (nombre, orden, es_otro) VALUES
    ('Identidad', 1, FALSE),
    ('Memoria y ancestros', 2, FALSE),
    ('Sagrado o ritual', 3, FALSE),
    ('Reciprocidad y unión', 4, FALSE),
    ('Celebración', 5, FALSE),
    ('Salud y cuidado', 6, FALSE),
    ('Transmisión', 7, FALSE),
    ('Prestigio y estatus', 8, FALSE);

-- Listas!O: Obtencion (7 opciones)
INSERT INTO obtencion (nombre, orden, es_otro) VALUES
    ('Cultivo propio', 1, FALSE),
    ('Recolección silvestre', 2, FALSE),
    ('Crianza propia', 3, FALSE),
    ('Trueque / intercambio', 4, FALSE),
    ('Regalo', 5, FALSE),
    ('Reciprocidad (ranti ranti)', 6, FALSE),
    ('Compra', 7, FALSE);

-- Listas!Q: ComoCome (12 opciones)
INSERT INTO como_come (nombre, orden, es_otro) VALUES
    ('Con la mano', 1, FALSE),
    ('Con cuchara', 2, FALSE),
    ('Con cuchara de palo', 3, FALSE),
    ('Con cubiertos (cuchara, tenedor, cuchillo)', 4, FALSE),
    ('Bebido en pilche, mate o jarro', 5, FALSE),
    ('En plato individual', 6, FALSE),
    ('De una misma fuente compartida', 7, FALSE),
    ('Sentados en el suelo, en pampamesa', 8, FALSE),
    ('Sentados a la mesa', 9, FALSE),
    ('En la chakra o en la minga', 10, FALSE),
    ('En el cementerio', 11, FALSE),
    ('Otro (escriba cuál)', 12, TRUE);

-- Listas!R: ComoSirve (8 opciones)
INSERT INTO como_sirve (nombre, orden, es_otro) VALUES
    ('En pampamesa (sobre manteles en el suelo, comida compartida)', 1, FALSE),
    ('En plato individual servido por la cocinera / el cocinero', 2, FALSE),
    ('En fuente, batea u olla al centro para compartir', 3, FALSE),
    ('Envuelto o sobre hoja (achira, maíz, plátano)', 4, FALSE),
    ('En pilche, mate o pondo (bebidas)', 5, FALSE),
    ('Directo de la olla de barro', 6, FALSE),
    ('Para llevar (kukayu / fiambre)', 7, FALSE),
    ('Otro (escriba cuál)', 8, TRUE);

-- Listas!S: OrdenServicio (8 opciones)
INSERT INTO orden_servicio (nombre, orden, es_otro) VALUES
    ('Primero a los mayores', 1, FALSE),
    ('Primero a las autoridades o priostes', 2, FALSE),
    ('Primero al invitado o compadre (en abundancia, como respeto)', 3, FALSE),
    ('Primera porción a la Pachamama o a los difuntos', 4, FALSE),
    ('A todos por igual, al mismo tiempo', 5, FALSE),
    ('Primero a los hombres', 6, FALSE),
    ('Primero a los niños', 7, FALSE),
    ('Otro (escriba cuál)', 8, TRUE);

-- Listas!T: ComidaDia (9 opciones)
INSERT INTO comida_dia (nombre, orden, es_otro) VALUES
    ('Madrugada, antes de salir a la chakra (colada, café)', 1, FALSE),
    ('Desayuno', 2, FALSE),
    ('Media mañana / kukayu en la chakra o la minga', 3, FALSE),
    ('Almuerzo', 4, FALSE),
    ('Media tarde / café de la tarde', 5, FALSE),
    ('Merienda', 6, FALSE),
    ('Cena', 7, FALSE),
    ('En la fiesta, a cualquier hora', 8, FALSE),
    ('Otro (escriba cuál)', 9, TRUE);

-- Listas!V: ValorEnerg (4 opciones)
-- Nota: se conserva la lista V tal como está en el Excel (ver docs/01_hallazgos.md, H-02).
INSERT INTO valor_energetico (nombre, orden, es_otro) VALUES
    ('Hembra', 1, FALSE),
    ('Macho', 2, FALSE),
    ('Caliente', 3, FALSE),
    ('Fresco', 4, FALSE);

-- Listas!W: Disponib (5 opciones)
INSERT INTO disponibilidad_actual (nombre, orden, es_otro) VALUES
    ('Abundante', 1, FALSE),
    ('Suficiente', 2, FALSE),
    ('Escasa', 3, FALSE),
    ('Muy escasa / en riesgo', 4, FALSE),
    ('Ya no se encuentra', 5, FALSE);

-- Listas!X: PrevProc (12 opciones)
INSERT INTO procesamiento_previo (nombre, orden, es_otro) VALUES
    ('Ninguno (fresco)', 1, FALSE),
    ('Germinado', 2, FALSE),
    ('Secado al sol', 3, FALSE),
    ('Tostado', 4, FALSE),
    ('Molido', 5, FALSE),
    ('Remojado', 6, FALSE),
    ('Fermentado', 7, FALSE),
    ('Cocido / pelado (mote)', 8, FALSE),
    ('Ahumado', 9, FALSE),
    ('Refrigerado', 10, FALSE),
    ('Congelado', 11, FALSE),
    ('Otro', 12, TRUE);

-- Listas!Z: QuienPrepara (13 opciones)
INSERT INTO quien_prepara (nombre, orden, es_otro) VALUES
    ('La / el informante', 1, FALSE),
    ('Padres (madre / padre)', 2, FALSE),
    ('Abuelos o bisabuelos', 3, FALSE),
    ('Tías o tíos', 4, FALSE),
    ('Hermanos o primos', 5, FALSE),
    ('Hijas o hijos', 6, FALSE),
    ('Familia política (suegros, cuñados, cónyuge)', 7, FALSE),
    ('Persona mayor de la comunidad', 8, FALSE),
    ('Cocinera/o tradicional', 9, FALSE),
    ('Amiga/o o vecina/o', 10, FALSE),
    ('Toda la familia', 11, FALSE),
    ('Grupo comunitario / priostes', 12, FALSE),
    ('Otro', 13, TRUE);

-- Listas!AA: Tecnica (20 opciones)
INSERT INTO tecnica_culinaria (nombre, orden, es_otro) VALUES
    ('Hervir / cocer en agua', 1, FALSE),
    ('Cocer al vapor', 2, FALSE),
    ('Asar a la brasa', 3, FALSE),
    ('Asar a la parrilla', 4, FALSE),
    ('Hornear', 5, FALSE),
    ('Freír', 6, FALSE),
    ('Sofreír / refrito', 7, FALSE),
    ('Guisar / estofar', 8, FALSE),
    ('Tostar', 9, FALSE),
    ('Moler', 10, FALSE),
    ('Cernir / tamizar', 11, FALSE),
    ('Remojar', 12, FALSE),
    ('Pelar', 13, FALSE),
    ('Picar / cortar', 14, FALSE),
    ('Licuar / majar', 15, FALSE),
    ('Amasar', 16, FALSE),
    ('Envolver', 17, FALSE),
    ('Fermentar', 18, FALSE),
    ('Reducir / espesar', 19, FALSE),
    ('Otro', 20, TRUE);

-- Listas!AB: TecnicaLocal (19 opciones)
INSERT INTO tecnica_local (nombre, orden, es_otro) VALUES
    ('Tostado en tiesto (kamcha)', 1, FALSE),
    ('Molienda en piedra o batán', 2, FALSE),
    ('Pelado de maíz con ceniza o cal (mote pelado)', 3, FALSE),
    ('Mote cocido en olla de barro', 4, FALSE),
    ('Chuchuca (maíz tierno cocido y secado al sol)', 5, FALSE),
    ('Germinado de maíz para jora', 6, FALSE),
    ('Fermentación de chicha (aswa) en pondo', 7, FALSE),
    ('Desamargado del chocho en agua corriente', 8, FALSE),
    ('Soleado o endulzado de ocas al sol', 9, FALSE),
    ('Secado o deshidratado al sol', 10, FALSE),
    ('Cocción en horno de tierra (pampa / huatia)', 11, FALSE),
    ('Envuelto en hoja de achira, maíz o plátano (humitas, tamales)', 12, FALSE),
    ('Asado de cuy al carbón con vara', 13, FALSE),
    ('Fritada en paila de bronce (cocción en su propia grasa)', 14, FALSE),
    ('Hornado en horno de leña', 15, FALSE),
    ('Ahumado al fogón', 16, FALSE),
    ('Colada o mazamorra espesada con harina de granos', 17, FALSE),
    ('Cocción lenta a leña en olla de barro', 18, FALSE),
    ('Otro (escriba cuál)', 19, TRUE);

-- Listas!AD: Unidad (17 opciones)
INSERT INTO unidad (nombre, orden, es_otro) VALUES
    ('Gramos (g)', 1, FALSE),
    ('Kilogramos (kg)', 2, FALSE),
    ('Libras (lb)', 3, FALSE),
    ('Onzas (oz)', 4, FALSE),
    ('Arroba', 5, FALSE),
    ('Mililitros (ml)', 6, FALSE),
    ('Litros (l)', 7, FALSE),
    ('Taza', 8, FALSE),
    ('Cucharada', 9, FALSE),
    ('Cucharadita', 10, FALSE),
    ('Pizca', 11, FALSE),
    ('Puñado', 12, FALSE),
    ('Atado / manojo', 13, FALSE),
    ('Unidad / pieza', 14, FALSE),
    ('Medida local (mate, pilche, jarro)', 15, FALSE),
    ('Al gusto', 16, FALSE),
    ('Otro', 17, TRUE);

-- Listas!AE: Utensilio (16 opciones)
INSERT INTO utensilio (nombre, orden, es_otro) VALUES
    ('Olla de barro', 1, FALSE),
    ('Tiesto', 2, FALSE),
    ('Piedra de moler (kutana)', 3, FALSE),
    ('Batán', 4, FALSE),
    ('Molino de mano', 5, FALSE),
    ('Cedazo o cernidor', 6, FALSE),
    ('Cuchara de palo', 7, FALSE),
    ('Batea de madera', 8, FALSE),
    ('Olla de metal', 9, FALSE),
    ('Olla de presión', 10, FALSE),
    ('Paila de bronce', 11, FALSE),
    ('Pondo / pilche', 12, FALSE),
    ('Cuchillo', 13, FALSE),
    ('Tabla de picar', 14, FALSE),
    ('Mortero', 15, FALSE),
    ('Otro (escriba cuál)', 16, TRUE);

-- Listas!AF: Equipo (18 opciones)
INSERT INTO equipo (nombre, orden, es_otro) VALUES
    ('Fogón de leña', 1, FALSE),
    ('Horno de leña', 2, FALSE),
    ('Cocina a gas', 3, FALSE),
    ('Cocina de inducción', 4, FALSE),
    ('Cocina eléctrica', 5, FALSE),
    ('Horno a gas', 6, FALSE),
    ('Horno eléctrico', 7, FALSE),
    ('Microondas', 8, FALSE),
    ('Licuadora', 9, FALSE),
    ('Batidora', 10, FALSE),
    ('Procesador de alimentos', 11, FALSE),
    ('Molino eléctrico', 12, FALSE),
    ('Refrigeradora', 13, FALSE),
    ('Congelador', 14, FALSE),
    ('Olla arrocera', 15, FALSE),
    ('Freidora de aire', 16, FALSE),
    ('Ninguno', 17, FALSE),
    ('Otro (escriba cuál)', 18, TRUE);

-- Listas!AG: Responsable (7 opciones)
INSERT INTO responsable_paso (nombre, orden, es_otro) VALUES
    ('Mujer adulta', 1, FALSE),
    ('Hombre adulto', 2, FALSE),
    ('Abuela / abuelo', 3, FALSE),
    ('Jóvenes', 4, FALSE),
    ('Niñas / niños', 5, FALSE),
    ('Toda la familia', 6, FALSE),
    ('Grupo comunitario', 7, FALSE);

-- Listas!D: Edad (3 opciones del Excel + «Menor de 20 años» agregada por el equipo, H-12)
INSERT INTO rango_edad (nombre, orden, es_otro) VALUES
    ('Menor de 20 años', 1, FALSE),
    ('20 – 40 años', 2, FALSE),
    ('41 – 60 años', 3, FALSE),
    ('Más de 60 años', 4, FALSE);

-- Listas!M: Categoria (23 opciones) con ambito ANIMAL/VEGETAL.
-- El ambito ANIMAL corresponde exactamente a la lista Listas!N (CatAnimal):
-- las categorias que no estan en CatAnimal usan partes de la planta (VEGETAL),
-- incluida "Grasa" y "Otro", igual que en el Excel.
INSERT INTO categoria_ingrediente (nombre, ambito, orden, es_otro) VALUES
    ('Cereal / grano', 'VEGETAL', 1, FALSE),
    ('Leguminosa', 'VEGETAL', 2, FALSE),
    ('Tubérculo / raíz', 'VEGETAL', 3, FALSE),
    ('Hortaliza', 'VEGETAL', 4, FALSE),
    ('Fruta', 'VEGETAL', 5, FALSE),
    ('Hierba aromática / medicinal', 'VEGETAL', 6, FALSE),
    ('Especia / condimento', 'VEGETAL', 7, FALSE),
    ('Carne / animal', 'ANIMAL', 8, FALSE),
    ('Bovino (res)', 'ANIMAL', 9, FALSE),
    ('Porcino (cerdo)', 'ANIMAL', 10, FALSE),
    ('Ovino (borrego)', 'ANIMAL', 11, FALSE),
    ('Caprino (chivo)', 'ANIMAL', 12, FALSE),
    ('Cuy', 'ANIMAL', 13, FALSE),
    ('Conejo', 'ANIMAL', 14, FALSE),
    ('Ave de corral (gallina, pollo)', 'ANIMAL', 15, FALSE),
    ('Pato / pavo', 'ANIMAL', 16, FALSE),
    ('Pescado (trucha, tilapia)', 'ANIMAL', 17, FALSE),
    ('Camélido (llama, alpaca)', 'ANIMAL', 18, FALSE),
    ('Lácteo / huevo', 'ANIMAL', 19, FALSE),
    ('Grasa', 'VEGETAL', 20, FALSE),
    ('Endulzante', 'VEGETAL', 21, FALSE),
    ('Agua / líquido', 'VEGETAL', 22, FALSE),
    ('Otro', 'VEGETAL', 23, TRUE);

-- Listas!Y (PartesVegetal, 16 opciones) y Listas!AC (PartesAnimal, 38 opciones).
-- Se unifican en parte_utilizada; "Otro" existe una vez en cada ambito.
INSERT INTO parte_utilizada (nombre, ambito, orden, es_otro) VALUES
    ('Raíz', 'VEGETAL', 1, FALSE),
    ('Tubérculo', 'VEGETAL', 2, FALSE),
    ('Rizoma o bulbo', 'VEGETAL', 3, FALSE),
    ('Tallo', 'VEGETAL', 4, FALSE),
    ('Hoja', 'VEGETAL', 5, FALSE),
    ('Flor', 'VEGETAL', 6, FALSE),
    ('Fruto', 'VEGETAL', 7, FALSE),
    ('Semilla o grano', 'VEGETAL', 8, FALSE),
    ('Mazorca / choclo', 'VEGETAL', 9, FALSE),
    ('Vaina', 'VEGETAL', 10, FALSE),
    ('Brote o cogollo', 'VEGETAL', 11, FALSE),
    ('Corteza', 'VEGETAL', 12, FALSE),
    ('Planta entera', 'VEGETAL', 13, FALSE),
    ('Grasa vegetal', 'VEGETAL', 14, FALSE),
    ('No aplica (ingrediente animal o mineral)', 'VEGETAL', 15, FALSE),
    ('Otro', 'VEGETAL', 16, TRUE),
    ('Carne', 'ANIMAL', 1, FALSE),
    ('Piel / cuero (cuerito)', 'ANIMAL', 2, FALSE),
    ('Pelo', 'ANIMAL', 3, FALSE),
    ('Sangre', 'ANIMAL', 4, FALSE),
    ('Patas', 'ANIMAL', 5, FALSE),
    ('Vísceras / menudencia', 'ANIMAL', 6, FALSE),
    ('Criadillas / testículos', 'ANIMAL', 7, FALSE),
    ('Ojos', 'ANIMAL', 8, FALSE),
    ('Sesos', 'ANIMAL', 9, FALSE),
    ('Cabeza', 'ANIMAL', 10, FALSE),
    ('Lengua', 'ANIMAL', 11, FALSE),
    ('Orejas', 'ANIMAL', 12, FALSE),
    ('Hocico / trompa', 'ANIMAL', 13, FALSE),
    ('Cuello / pescuezo', 'ANIMAL', 14, FALSE),
    ('Costillas', 'ANIMAL', 15, FALSE),
    ('Lomo', 'ANIMAL', 16, FALSE),
    ('Pierna', 'ANIMAL', 17, FALSE),
    ('Brazuelo / paleta', 'ANIMAL', 18, FALSE),
    ('Pechuga', 'ANIMAL', 19, FALSE),
    ('Alas', 'ANIMAL', 20, FALSE),
    ('Huesos', 'ANIMAL', 21, FALSE),
    ('Tuétano / médula', 'ANIMAL', 22, FALSE),
    ('Cartílago', 'ANIMAL', 23, FALSE),
    ('Grasa animal (manteca, chicharrón)', 'ANIMAL', 24, FALSE),
    ('Panza / mondongo', 'ANIMAL', 25, FALSE),
    ('Tripas / intestinos', 'ANIMAL', 26, FALSE),
    ('Hígado', 'ANIMAL', 27, FALSE),
    ('Corazón', 'ANIMAL', 28, FALSE),
    ('Riñones', 'ANIMAL', 29, FALSE),
    ('Pulmones (bofe)', 'ANIMAL', 30, FALSE),
    ('Bazo', 'ANIMAL', 31, FALSE),
    ('Mollejas', 'ANIMAL', 32, FALSE),
    ('Ubre', 'ANIMAL', 33, FALSE),
    ('Rabo / cola', 'ANIMAL', 34, FALSE),
    ('Animal entero (cuy, ave)', 'ANIMAL', 35, FALSE),
    ('Leche', 'ANIMAL', 36, FALSE),
    ('Huevo', 'ANIMAL', 37, FALSE),
    ('Otro', 'ANIMAL', 38, TRUE);

-- Listas!P: Meses / calendario agrícola (21 opciones).
-- tipo: TODO_ANIO (excluyente), PERIODO agrícola, MES o OTRO (texto libre).
INSERT INTO periodo_disponibilidad (nombre, tipo, orden, es_otro) VALUES
    ('Todo el año', 'TODO_ANIO', 1, FALSE),
    ('Tiempo de siembra – Kuya Raymi (septiembre a noviembre)', 'PERIODO', 2, FALSE),
    ('Tiempo de deshierbe y aporque – Capac Raymi (diciembre a enero)', 'PERIODO', 3, FALSE),
    ('Tiempo de florecimiento y granos tiernos – Pawkar Raymi (febrero a abril)', 'PERIODO', 4, FALSE),
    ('Tiempo de cosecha – Inti Raymi (mayo a julio)', 'PERIODO', 5, FALSE),
    ('Tiempo de descanso y preparación de la tierra (julio a agosto)', 'PERIODO', 6, FALSE),
    ('Época de lluvias (octubre a mayo)', 'PERIODO', 7, FALSE),
    ('Época seca / verano (junio a septiembre)', 'PERIODO', 8, FALSE),
    ('Enero – Kamay Killa', 'MES', 9, FALSE),
    ('Febrero – Pawkar Waray', 'MES', 10, FALSE),
    ('Marzo – Pacha Pukuy', 'MES', 11, FALSE),
    ('Abril – Inka Raymi', 'MES', 12, FALSE),
    ('Mayo – Aymuray', 'MES', 13, FALSE),
    ('Junio – Inti Raymi', 'MES', 14, FALSE),
    ('Julio – Chakra Kunakuy', 'MES', 15, FALSE),
    ('Agosto – Chakra Yapuy', 'MES', 16, FALSE),
    ('Septiembre – Kuya Raymi', 'MES', 17, FALSE),
    ('Octubre – Uma Raymi', 'MES', 18, FALSE),
    ('Noviembre – Aya Markay Killa', 'MES', 19, FALSE),
    ('Diciembre – Capac Raymi', 'MES', 20, FALSE),
    ('Otro (escriba cuál)', 'OTRO', 21, TRUE);

COMMIT;
