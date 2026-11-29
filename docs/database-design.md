# Diseño de base de datos

PostgreSQL 17 + Sequelize 6. Las 6 entidades del documento ya tienen tabla:

- `migrations/20261127000000-create-users.cjs`
- `migrations/20261129000000-create-courses-and-learning.cjs`

Los modelos están en `api/src/models/` y sus relaciones en `models/index.js`. En código se usan nombres en inglés (columnas en `snake_case`); la tabla muestra a qué campo del documento corresponde cada uno.

## Entidades

### Usuario (`users`)
| Columna | Documento | Tipo | Notas |
|---|---|---|---|
| id | id | UUID PK | |
| name | nombre | STRING(120) | |
| email | email | STRING(255) | único (sin distinguir mayúsculas) |
| password_hash | passwordHash | STRING(255) | bcrypt, nunca se devuelve |
| role | rol | ENUM(`student`, `instructor`) | |
| created_at | creadoEn | DATE | |

### Curso (`courses`)
| Columna | Documento | Tipo | Notas |
|---|---|---|---|
| id | id | UUID PK | |
| title | titulo | STRING(150) | |
| description | descripcion | TEXT | |
| category | categoria | STRING(60) | Programación, Diseño, Idiomas, Negocios, Otros |
| level | nivel | ENUM(`basico`, `intermedio`, `avanzado`) | |
| status | estado | ENUM(`draft`, `published`, `archived`) | nuevo = `draft` |
| instructor_id | instructorId | FK → users | RESTRICT |
| created_at | creadoEn | DATE | |

### Lección (`lessons`)
| Columna | Documento | Tipo | Notas |
|---|---|---|---|
| id | id | UUID PK | |
| course_id | cursoId | FK → courses | CASCADE |
| title | titulo | STRING(150) | |
| type | tipo | ENUM(`content`, `quiz`) | |
| content | contenido | TEXT | |
| video_url | videoUrl | STRING(500) | |
| position | orden | INTEGER | |
| min_score | notaMinima | INTEGER | solo cuestionarios (0-100) |

### Pregunta (`questions`)
| Columna | Documento | Tipo | Notas |
|---|---|---|---|
| id | id | UUID PK | |
| lesson_id | leccionId | FK → lessons | CASCADE |
| statement | enunciado | TEXT | |
| options | opciones | JSONB | lista de textos |
| correct_index | indiceCorrecto | INTEGER | nunca se envía al cliente (RN-02) |

### Inscripción (`enrollments`)
| Columna | Documento | Tipo | Notas |
|---|---|---|---|
| id | id | UUID PK | |
| student_id | estudianteId | FK → users | |
| course_id | cursoId | FK → courses | RESTRICT (RN-06) |
| completed | completado | BOOLEAN | |
| created_at | fechaInscripcion | DATE | |
| | | | único (`student_id`, `course_id`) → RN-04 |

### Progreso (`progress`)
| Columna | Documento | Tipo | Notas |
|---|---|---|---|
| id | id | UUID PK | |
| enrollment_id | inscripcionId | FK → enrollments | CASCADE |
| lesson_id | leccionId | FK → lessons | CASCADE |
| completed | completada | BOOLEAN | |
| attempts | intentos | INTEGER | máximo 3 (RN-03) |
| best_score | mejorNota | INTEGER | |
| updated_at | actualizadoEn | DATE | |
| | | | único (`enrollment_id`, `lesson_id`) |

## Relaciones

```
User(instructor) 1─N Course 1─N Lesson 1─N Question
User(student)    1─N Enrollment N─1 Course
Enrollment       1─N Progress   N─1 Lesson
```

## Migraciones

En Docker se aplican solas al arrancar la API. En local:

```bash
cd api
npm run db:migrate
```
