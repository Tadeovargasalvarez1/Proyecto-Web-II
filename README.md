# MiniAula

Plataforma web de cursos cortos (mini LMS). Proyecto final de **Ingeniería Web 2**.

- **Instructor:** crea cursos con lecciones y cuestionarios, los publica y sigue el avance de sus estudiantes.
- **Estudiante:** explora el catálogo, se inscribe, avanza lección por lección, rinde cuestionarios y ve su progreso.

## Stack

| Parte | Tecnologías |
|---|---|
| API (`api/`) | Node.js 22, Express 5 (módulos ES), Sequelize 6, PostgreSQL 17, JWT, bcrypt, Zod, Swagger UI, Helmet, CORS, express-rate-limit, Morgan |
| Web (`web/`) | React 19, Vite, React Router 7, Tailwind CSS 3, Context API, Axios, React Hook Form |
| Infraestructura | Docker, Docker Compose, Nginx |

## Levantar el proyecto

Solo hace falta Docker.

1. Crea el archivo de variables:
   ```bash
   cp .env.example .env
   ```
2. Edita `.env` y pon una contraseña en `DB_PASSWORD` y un secreto de al menos 32 caracteres en `JWT_SECRET`. Para generarlo:
   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```
3. Levanta los tres servicios (base de datos, API y web):
   ```bash
   docker compose up --build
   ```

| Qué | Dirección |
|---|---|
| Aplicación | http://localhost:8080 |
| API | http://localhost:3000/api/health |
| Documentación Swagger | http://localhost:3000/api/docs |

Las migraciones se aplican solas al arrancar la API. Si el puerto 3000 u 8080 está ocupado, cambia `API_PORT` o `WEB_PORT` en `.env`.

Para detenerlo: `docker compose down`. Para borrar también los datos: `docker compose down -v`.

## Variables de entorno

| Variable | Para qué |
|---|---|
| `DB_NAME`, `DB_USER`, `DB_PASSWORD` | Credenciales de PostgreSQL |
| `JWT_SECRET` | Firma de los tokens (mínimo 32 bytes) |
| `JWT_EXPIRES_IN` | Duración de la sesión (por defecto `1d`) |
| `CORS_ORIGIN` | Origen permitido del frontend |
| `API_PORT`, `WEB_PORT` | Puertos publicados en tu máquina |
| `VITE_API_URL` | URL de la API para el frontend (`web/.env`, por defecto `/api`) |

Cada carpeta (`api/`, `web/`) tiene además su propio `.env.example` para desarrollo sin Docker. Los archivos `.env` nunca se suben al repositorio.

## Seed y usuarios de prueba

Con los contenedores levantados, carga los datos de demostración:

```bash
docker compose exec api npx sequelize-cli db:seed:all
```

Crea 2 instructores, 3 estudiantes y 3 cursos publicados de 5 lecciones, cada uno con un cuestionario final (nota mínima 70). Se puede correr varias veces: si los datos ya existen, no hace nada. Para quitarlos: `docker compose exec api npx sequelize-cli db:seed:undo:all`.

Todos usan la contraseña de prueba **`MiniAula123`**.

| Rol | Correo | Qué tiene |
|---|---|---|
| Instructor | `ana@miniaula.test` | "JavaScript desde cero" y "Diseño de interfaces" |
| Instructor | `bruno@miniaula.test` | "Inglés para principiantes" |
| Estudiante | `carla@miniaula.test` | Inscrita en 2 cursos, con 40 % de avance en JavaScript |
| Estudiante | `diego@miniaula.test` | Sin inscripciones |
| Estudiante | `elena@miniaula.test` | Sin inscripciones |

## Probar la API con Postman

Importa [docs/postman/MiniAula.postman_collection.json](docs/postman/MiniAula.postman_collection.json) en Postman. Tiene todos los endpoints en el orden de uso (login, crear curso, lecciones, cuestionario, publicar, inscribirse, avanzar, rendir y panel) y guarda solos el token y los ids. Con el seed cargado, ejecútala completa con el Runner. Si tu API no está en el puerto 3000, cambia la variable `baseUrl` de la colección.

Desde la terminal, con Newman:

```bash
npx newman run docs/postman/MiniAula.postman_collection.json
```

## Desarrollo sin Docker

```bash
docker compose up -d db          # solo la base de datos

cd api && cp .env.example .env && npm install
npm run db:migrate && npm run dev   # http://localhost:3000

cd web && cp .env.example .env && npm install
npm run dev                          # http://localhost:5173
```

Con Docker Compose, Swagger queda disponible en `http://localhost:3000/api/docs` después de levantar los servicios. Para iniciar todo el proyecto: `docker compose up --build`.

| Comando | Dónde | Qué hace |
|---|---|---|
| `npm run dev` | api / web | Desarrollo con recarga |
| `npm test` | api | Pruebas |
| `npm run db:migrate` | api | Aplica migraciones |
| `npm run build` | web | Compila a `dist/` |

## Dónde está cada cosa

```
api/src/modules/<dominio>/   rutas, controlador, servicio, repositorio y validador de cada dominio
api/src/models/              tablas y relaciones
api/src/middlewares/         JWT y rol, validación, errores
web/src/pages/<rol>/         pantallas de auth, account, student e instructor
web/src/services/            única capa que llama a la API
```

Detalle en [docs/architecture.md](docs/architecture.md). Endpoints en [docs/api-structure.md](docs/api-structure.md) y modelo de datos en [docs/database-design.md](docs/database-design.md).

## Estado

| Hecho | Pendiente |
|---|---|
| RF-01 a RF-16 | — |
| RN-01 a RN-08 | — |
| Las 6 tablas, migraciones, seed y colección de Postman | Tag `v1.0.0` y video |

## Git

Ramas `main`, `develop`, `feature/*`, `fix/*` y `docs/*`, con Pull Requests y Conventional Commits. Ver [docs/development-guide.md](docs/development-guide.md).

## Video

[Presentación de Mini Aula](https://www.youtube.com/watch?v=cVkop-mTFGc)
