# PoC de Registro Digital de Fichas de Campo: Ingredientes, Saberes y Territorio

**Proyecto:** Plataforma Digital de Saberes Ancestrales y Repositorio de Información del Proyecto EMPOWER2LIV@UTN (Subproyecto 6 - Saberes Ancestrales)  
**Asignatura:** Desarrollo de Software Empresarial — 7.º semestre, Ingeniería de Software (UTN)  
**Docente:** Mauricio Rea P.  

---

## Integrantes del Equipo

* *[Jesús Colta]*
* *[Pedro Flores]*
* *[Mateo Gómez]*

---

## Tecnologías Seleccionadas y Justificación (Actividad 4)

Para responder al objetivo de la PoC —reemplazar la ficha de campo en Excel sin pérdida de datos, normalizando la información en PostgreSQL y optimizando la experiencia de llenado— se seleccionó un stack unificado en JavaScript/TypeScript:

### Backend: Node.js
* **Modelo de datos relacional y transaccional:** Permite integrar de forma madura controladores y ORMs (como `pg`, Prisma o Sequelize) para gestionar las inserciones y actualizaciones en múltiples tablas (`datos_generales`, `ingredientes`, `preparacion`) dentro de transacciones atómicas en PostgreSQL.
* **Validación y reglas de negocio:** Facilita la implementación de validaciones en el servidor con esquemas declarativos (p. ej., Zod o Joi) y respuestas de error estructuradas, asegurando la integridad de las fichas completas e incompletas.
* **Portabilidad entre sistemas operativos:** Al ser multiplataforma y ligero, permite ejecutar la PoC localmente en cualquier entorno del equipo y garantiza compatibilidad directa con futuros servidores **Fedora Linux** y **AlmaLinux** sin dependencias exclusivas de un sistema operativo.
* **Eficiencia en el desarrollo:** Al compartir lenguaje con el frontend, reduce la fricción técnica del equipo, agiliza la serialización nativa de JSON y simplifica la exposición y documentación de endpoints REST (OpenAPI/Swagger).

### Frontend: React
* **Formularios complejos y dinámicos:** La arquitectura basada en componentes y manejo de estado local permite gestionar sin recargas de página las secciones cortas con indicador de avance, la adición/duplicación/eliminación dinámica de filas (hasta 40 ingredientes y 25 pasos) y el guardado de borradores.
* **Renderizado condicional y catálogos dependientes:** Facilita mostrar u ocultar campos según la respuesta del usuario (como la opción «Otro» editable) y filtrar dinámicamente las partes del animal o planta según la categoría del ingrediente seleccionada.
* **Usabilidad y adaptabilidad:** Cuenta con un ecosistema consolidado para listas largas con búsqueda, mensajes de validación junto a cada campo, alertas antes de perder cambios no guardados, navegación por teclado y diseño responsivo para tabletas y teléfonos móviles.

### Base de Datos: PostgreSQL
* **Normalización e integridad referencial:** Soporta de forma nativa claves foráneas, restricciones `CHECK`, tipos de datos estrictos y vistas o consultas agregadas para calcular los totales de la hoja `4_Resumen` directamente desde los registros almacenados[cite: 1, 2, 3, 4, 5, 6].

---

## Guía de Instalación y Ejecución
*(Se completará en el Hito 3 - Actividad 7)*

## Consideraciones para Despliegue en Fedora Linux y AlmaLinux
*(Se completará en el Hito 3 - Actividad 7)*