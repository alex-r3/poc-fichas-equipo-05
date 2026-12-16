# PoC de Registro Digital de Fichas de Campo — Backend API

**Proyecto:** Plataforma Digital de Saberes Ancestrales y Repositorio de Información (`EMPOWER2LIV@UTN`)  
**Asignatura:** Desarrollo de Software Empresarial — 7.º semestre, Ingeniería de Software (UTN)  
**Docente:** Mauricio Rea P.  

## Integrantes del Equipo
* **Jesús Colta** — Arquitectura base, Sequelize ORM, Fichas de Campo y Validaciones Transaccionales
* **Pedro Flores** — Catálogos maestros (28 tablas), Informantes y Relaciones de Ingredientes/Disponibilidad
* **Mateo Gómez** — Pasos de preparación, Evidencia fotográfica, Vista Resumen (`v_ficha_resumen`) y Exportación Excel

---

## Requisitos Previos
* **Node.js** v18 o superior
* **PostgreSQL** 14 o superior (probado en PostgreSQL 18)

## Instalación y Ejecución
1. **Crear la base de datos y ejecutar los scripts SQL:**
   ```bash
   psql -U postgres -c "CREATE DATABASE poc_fichas;"
   psql -U postgres -d poc_fichas -v ON_ERROR_STOP=1 -f db/01_esquema.sql
   psql -U postgres -d poc_fichas -v ON_ERROR_STOP=1 -f db/02_catalogos.sql
   ```
2. **Instalar dependencias de Node.js:**
   ```bash
   npm install
   ```
3. **Configurar variables de entorno:**
   ```bash
   cp .env.example .env
   ```
4. **Verificar conexión a PostgreSQL y levantar el servidor:**
   ```bash
   npm run db:test
   npm run dev
   ```
