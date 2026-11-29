# Estructura de la API

Base: `/api`. Respuestas correctas:

```json
{ "success": true, "message": "...", "data": {} }
```

Errores (formato único, RT-B05):

```json
{ "error": { "code": "NOT_FOUND", "message": "Curso no encontrado", "details": null } }
```

Los datos inválidos en body, params o query devuelven `422 VALIDATION_ERROR` con `details: [{ field, message }]`.

## Implementado

| Método | Ruta | Acceso | Requisito |
|---|---|---|---|
| GET | `/health` | Público | — |
| POST | `/auth/register` | Público (`name`, `email`, `password`, `role`: `student` \| `instructor`) | RF-01 |
| POST | `/auth/login` | Público | RF-02 |
| GET / PUT | `/users/me` | Autenticado (`name`, `email`) | RF-03 |
| GET | `/cursos?q=&categoria=&page=&limit=` | Público, solo publicados | RF-04, RN-05 |
| GET | `/cursos/:id` | Público, temario sin contenido | RF-05 |
| POST | `/cursos` | Instructor; siempre en borrador | RF-06 |
| PUT / DELETE | `/cursos/:id` | Instructor dueño; 409 si tiene inscritos | RF-06, RN-06, RN-07 |
| PATCH | `/cursos/:id/estado` | Instructor dueño (`published` \| `archived`); 422 sin lecciones | RF-07, RN-05 |
| GET | `/instructor/cursos` | Instructor | — |

Registro e inicio de sesión: máximo 10 intentos cada 15 minutos por IP.

## Pendiente

| Método | Ruta | Acceso |
|---|---|---|
| POST | `/cursos/:id/lecciones` | Instructor dueño |
| PUT / DELETE | `/lecciones/:id` | Instructor dueño |
| PATCH | `/cursos/:id/lecciones/orden` | Instructor dueño |
| POST | `/lecciones/:id/preguntas` | Instructor dueño |
| PUT / DELETE | `/preguntas/:id` | Instructor dueño |
| POST | `/cursos/:id/inscripcion` | Estudiante |
| GET | `/inscripciones/mias` | Estudiante |
| GET | `/lecciones/:id` | Estudiante inscrito (403 si está bloqueada) |
| POST | `/lecciones/:id/completar` | Estudiante inscrito |
| POST | `/lecciones/:id/intentos` | Estudiante inscrito |
| GET | `/cursos/:id/progreso` | Estudiante inscrito |
| GET | `/instructor/cursos/:id/resumen` | Instructor dueño |

Swagger en `/api/docs` (RT-B10) también está pendiente.
