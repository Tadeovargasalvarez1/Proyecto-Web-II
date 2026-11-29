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
| GET | `/instructor/cursos/:id` | Instructor dueño; curso completo con lecciones y preguntas (para el editor) | RF-06, RF-08, RF-14 |
| POST | `/cursos/:id/lecciones` | Instructor dueño (`title`, `type`, `content`, `videoUrl`, `minScore`); va al final | RF-08 |
| PUT / DELETE | `/lecciones/:id` | Instructor dueño; 409 si es la última de un curso publicado | RF-08, RN-05, RN-07 |
| PATCH | `/cursos/:id/lecciones/orden` | Instructor dueño (`lessonIds` en el nuevo orden, todas sin repetir) | RF-09 |
| POST | `/lecciones/:id/preguntas` | Instructor dueño; solo en cuestionarios (`statement`, `options`, `correctIndex`) | RF-14 |
| PUT / DELETE | `/preguntas/:id` | Instructor dueño | RF-14, RN-07 |
| GET | `/instructor/cursos/:id/resumen` | Instructor dueño; inscritos, progreso y nota promedio, completados, llegadas por lección y dónde se detienen | RF-16 |
| GET | `/inscripciones/mias` | Estudiante; cursos inscritos con `total`, `completed` y `percent` | RF-13, RN-08 |
| POST | `/cursos/:id/inscripcion` | Estudiante; 409 si ya está inscrito | RF-11, RN-04 |
| GET | `/cursos/:id/progreso` | Estudiante inscrito; estado de cada lección (`completed`, `locked`) y porcentaje | RF-10, RN-08 |
| GET | `/lecciones/:id` | Estudiante inscrito; 403 si está bloqueada; preguntas sin respuesta correcta | RF-10, RN-01, RN-02 |
| POST | `/lecciones/:id/completar` | Estudiante inscrito; solo lecciones de contenido | RF-12, RN-01 |
| POST | `/lecciones/:id/intentos` | Estudiante inscrito (`answers`: índices elegidos); máximo 3, guarda la mejor nota | RF-15, RN-02, RN-03 |

Registro e inicio de sesión: máximo 10 intentos cada 15 minutos por IP.

### Reglas del avance (módulo `lecciones`)

- **RN-01:** una lección se abre si es la primera o si la anterior tiene `completed = true`. Las de contenido se completan con `/completar`; los cuestionarios, solo al aprobarlos.
- **RN-02:** `GET /lecciones/:id` devuelve las preguntas con `statement` y `options`, nunca `correctIndex`. La nota se calcula en el servidor (porcentaje de aciertos, 0-100) y la respuesta del intento no indica qué preguntas eran correctas.
- **RN-03:** el intento se registra con un único `UPDATE ... WHERE attempts < 3`, así ni peticiones simultáneas superan los 3 intentos. `best_score` guarda la nota más alta. Si la lección no define `notaMinima`, se exige 70.

## Colección de Postman

Todos los endpoints están en [postman/MiniAula.postman_collection.json](postman/MiniAula.postman_collection.json), con tests de estado y variables que se rellenan solas (RT-B10).
