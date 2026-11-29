# Arquitectura

## Vista general

```
Navegador ──► web (Nginx :80) ──/api/*──► api (Express :3000) ──► db (PostgreSQL :5432)
                 └─ sirve React compilado        red interna "backend" de Docker
```

- **Monorepo**: `api/` (backend) y `web/` (frontend) son aplicaciones independientes, cada una con su `package.json`, `Dockerfile` y `.env.example`.
- **Mismo origen**: en Docker, Nginx sirve el frontend y redirige `/api/*` a la API. En desarrollo, el proxy de Vite hace lo mismo. Por eso el frontend siempre llama a `/api` y CORS solo es necesario si se accede a la API directamente.

## Backend por capas

```
Routes → Controllers → Services → Repositories → Models (Sequelize) → PostgreSQL
```

| Capa | Responsabilidad | Regla |
|---|---|---|
| Routes | Declarar endpoints y aplicar middlewares | Sin lógica |
| Controllers | Leer `req`, llamar al servicio, responder | Sin lógica de negocio |
| Services | Reglas de negocio | No conocen Express |
| Repositories | Consultas Sequelize | Único sitio que toca los modelos |
| Models | Entidades y asociaciones | — |
| Middlewares | Errores, JWT, roles, validación Zod | — |
| Config | Entorno, BD, CORS | Toda variable de entorno pasa por `environment.js` |

### Dónde está cada cosa (API)

Cada dominio vive en su carpeta dentro de `api/src/modules/`, con un archivo por capa:

```
api/src/
├── modules/
│   ├── auth/     auth.routes · auth.controller · auth.service · auth.validator
│   ├── users/    users.routes · users.controller · users.service · users.repository · users.validator
│   ├── cursos/   cursos.routes · cursos.controller · cursos.service · cursos.repository · cursos.validator · cursos.middleware
│   └── health/   health.controller · health.service
├── models/       entidades Sequelize + relaciones (index.js)
├── middlewares/  compartidos: auth (JWT + rol), validate (Zod), error (formato único)
├── config/       entorno, base de datos, CORS
├── utils/        AppError
├── routes.js     monta cada módulo bajo /api
├── app.js        app Express sin listen (para tests)
└── server.js     conecta a la BD y arranca
```

Para cambiar algo de cursos, todo está en `modules/cursos/`. Un módulo nuevo (lecciones, inscripciones…) copia esa misma forma.

### Formato de errores (RT-B05)

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Datos inválidos", "details": [{ "field": "title", "message": "..." }] } }
```

`AppError(message, statusCode, details)` deduce `code` del estado HTTP (400 BAD_REQUEST, 401 UNAUTHORIZED, 403 FORBIDDEN, 404 NOT_FOUND, 409 CONFLICT, 422 VALIDATION_ERROR, 429 TOO_MANY_REQUESTS, 500 INTERNAL_ERROR).

### Seguridad transversal
- **Helmet**: cabeceras HTTP seguras.
- **CORS**: lista blanca desde `CORS_ORIGIN`.
- **express-rate-limit**: 300 peticiones / 15 min por IP y 10 intentos / 15 min en registro e inicio de sesión.
- **Morgan**: `dev` en desarrollo, `combined` en producción.
- **Errores**: `errorHandler` centralizado; los 5xx no exponen detalles fuera de desarrollo.
- `express.json` limitado a 1 MB.

## Frontend

React 19 + Vite + Tailwind CSS 3 + React Router 7.

- `App.jsx` → `BrowserRouter` → `AuthProvider` (Context API) → `AppRoutes`.
- `layouts/` definen la estructura (navbar/footer + `<Outlet />`).
- `services/api.js` es el único cliente Axios; los servicios de cada módulo lo reutilizan.
- Ver la sección siguiente para el detalle de carpetas.

### Dónde está cada cosa (web)

```
web/src/
├── pages/            una carpeta por tipo de usuario
│   ├── auth/         Login, Registro
│   ├── account/      Perfil
│   ├── student/      Catálogo, Detalle de curso, Panel
│   ├── instructor/   Mis cursos, Editor de curso
│   └── errors/       404
├── services/         única capa que habla con la API (api.js + un archivo por módulo)
├── hooks/            useAuth, useFetch
├── contexts/         AuthContext (sesión)
├── routes/           AppRoutes (mapa de rutas), ProtectedRoute (sesión y rol)
├── components/       ui/ (Button, Input) · common/ (CourseCard, DataState, Pagination…) · layout/ (Navbar, Footer)
└── utils/            constants (categorías, niveles, estados), forms (errores de la API en formularios)
```

## Decisiones técnicas

| Decisión | Motivo |
|---|---|
| ES Modules en la API | Requisito del stack; los archivos de Sequelize CLI usan `.cjs` porque la CLI no carga ESM |
| `node --env-file` en lugar de `dotenv` | Nativo en Node ≥ 22, evita una dependencia |
| `node:test` para pruebas | Nativo, sin dependencias extra |
| Tailwind 3 | El documento exige `tailwind.config.js` y `postcss.config.js` (Tailwind 4 ya no los usa) |
| Vite 8 | `@vitejs/plugin-react` actual lo requiere |
| Nginx como proxy de `/api` | Mismo origen: sin problemas de CORS ni URLs absolutas en el bundle |
