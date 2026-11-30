const errorResponse = {
  description: 'Error de la API',
  content: {
    'application/json': {
      schema: { $ref: '#/components/schemas/ApiError' },
    },
  },
};

const requestBody = (schema) => ({
  required: true,
  content: {
    'application/json': {
      schema: { $ref: `#/components/schemas/${schema}` },
    },
  },
});

const operation = (summary, tag, { authenticated = false, body, responses = {} } = {}) => ({
  summary,
  tags: [tag],
  ...(authenticated ? { security: [{ bearerAuth: [] }] } : {}),
  ...(body ? { requestBody: requestBody(body) } : {}),
  responses: {
    ...responses,
    ...Object.fromEntries(
      ['400', '401', '403', '404', '409', '422', '429'].map((status) => [status, errorResponse]),
    ),
  },
});

const paths = {
  '/health': {
    get: operation('Comprobar el estado de la API', 'Sistema', { responses: { '200': { description: 'API disponible' } } }),
  },
  '/auth/register': {
    post: operation('Registrar un usuario', 'Autenticación', { body: 'RegisterRequest', responses: { '201': { description: 'Usuario registrado' } } }),
  },
  '/auth/login': {
    post: operation('Iniciar sesión', 'Autenticación', { body: 'LoginRequest' }),
  },
  '/users/me': {
    get: operation('Obtener el perfil actual', 'Usuarios', { authenticated: true }),
    put: operation('Actualizar el perfil actual', 'Usuarios', { authenticated: true, body: 'UpdateProfileRequest' }),
  },
  '/cursos': {
    get: operation('Listar cursos publicados', 'Cursos', {
      responses: { '200': { description: 'Catálogo paginado' } },
      parameters: [
        { in: 'query', name: 'q', schema: { type: 'string' }, description: 'Texto de búsqueda' },
        { in: 'query', name: 'categoria', schema: { type: 'string', enum: ['Programación', 'Diseño', 'Idiomas', 'Negocios', 'Otros'] } },
        { in: 'query', name: 'page', schema: { type: 'integer', minimum: 1, default: 1 } },
        { in: 'query', name: 'limit', schema: { type: 'integer', minimum: 1, maximum: 50, default: 9 } },
      ],
    }),
    post: operation('Crear un curso en borrador', 'Cursos', { authenticated: true, body: 'CourseRequest', responses: { '201': { description: 'Curso creado' } } }),
  },
  '/cursos/{id}': {
    get: operation('Obtener el detalle de un curso publicado', 'Cursos'),
    put: operation('Actualizar un curso propio', 'Cursos', { authenticated: true, body: 'CourseRequest' }),
    delete: operation('Eliminar un curso propio', 'Cursos', { authenticated: true, responses: { '204': { description: 'Curso eliminado' } } }),
  },
  '/instructor/cursos': {
    get: operation('Listar los cursos del instructor actual', 'Instructor', { authenticated: true }),
  },
  '/instructor/cursos/{id}': {
    get: operation('Obtener curso, lecciones y preguntas para editar', 'Instructor', { authenticated: true }),
  },
  '/cursos/{id}/estado': {
    patch: operation('Cambiar el estado de un curso', 'Cursos', { authenticated: true, body: 'CourseStatusRequest' }),
  },
  '/cursos/{id}/lecciones': {
    post: operation('Agregar una lección al curso', 'Editor', { authenticated: true, body: 'CreateLessonRequest', responses: { '201': { description: 'Lección creada' } } }),
  },
  '/cursos/{id}/lecciones/orden': {
    patch: operation('Reordenar las lecciones de un curso', 'Editor', { authenticated: true, body: 'ReorderLessonsRequest' }),
  },
  '/lecciones/{id}': {
    get: operation('Obtener una lección para el estudiante inscrito', 'Aprendizaje', { authenticated: true }),
    put: operation('Actualizar una lección propia', 'Editor', { authenticated: true, body: 'UpdateLessonRequest' }),
    delete: operation('Eliminar una lección propia', 'Editor', { authenticated: true, responses: { '204': { description: 'Lección eliminada' } } }),
  },
  '/lecciones/{id}/preguntas': {
    post: operation('Agregar una pregunta a un cuestionario', 'Editor', { authenticated: true, body: 'QuestionRequest', responses: { '201': { description: 'Pregunta creada' } } }),
  },
  '/preguntas/{id}': {
    put: operation('Actualizar una pregunta propia', 'Editor', { authenticated: true, body: 'QuestionRequest' }),
    delete: operation('Eliminar una pregunta propia', 'Editor', { authenticated: true, responses: { '204': { description: 'Pregunta eliminada' } } }),
  },
  '/instructor/cursos/{id}/resumen': {
    get: operation('Obtener el resumen de progreso del curso', 'Instructor', { authenticated: true }),
  },
  '/inscripciones/mias': {
    get: operation('Listar las inscripciones del estudiante actual', 'Inscripciones', { authenticated: true }),
  },
  '/cursos/{id}/inscripcion': {
    post: operation('Inscribirse en un curso', 'Inscripciones', { authenticated: true, responses: { '201': { description: 'Inscripción creada' } } }),
  },
  '/cursos/{id}/progreso': {
    get: operation('Consultar el progreso en un curso', 'Aprendizaje', { authenticated: true }),
  },
  '/lecciones/{id}/completar': {
    post: operation('Completar una lección de contenido', 'Aprendizaje', { authenticated: true }),
  },
  '/lecciones/{id}/intentos': {
    post: operation('Enviar respuestas a un cuestionario', 'Aprendizaje', { authenticated: true, body: 'AttemptRequest' }),
  },
};

for (const [path, pathItem] of Object.entries(paths)) {
  if (!path.includes('{id}')) continue;
  for (const endpoint of Object.values(pathItem)) {
    endpoint.parameters = [
      ...(endpoint.parameters || []),
      { in: 'path', name: 'id', required: true, schema: { type: 'string', format: 'uuid' } },
    ];
  }
}

export const openapiSpecification = {
  openapi: '3.0.3',
  info: {
    title: 'MiniAula API',
    version: '1.0.0',
    description: 'Documentación de la API REST de MiniAula. Los endpoints privados requieren un token Bearer.',
  },
  servers: [{ url: '/api', description: 'API en el mismo host' }],
  tags: [
    { name: 'Sistema' },
    { name: 'Autenticación' },
    { name: 'Usuarios' },
    { name: 'Cursos' },
    { name: 'Instructor' },
    { name: 'Editor' },
    { name: 'Inscripciones' },
    { name: 'Aprendizaje' },
  ],
  paths,
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
    schemas: {
      ApiError: {
        type: 'object',
        properties: {
          error: {
            type: 'object',
            properties: {
              code: { type: 'string' },
              message: { type: 'string' },
              details: { nullable: true },
            },
            required: ['code', 'message', 'details'],
          },
        },
        required: ['error'],
      },
      RegisterRequest: {
        type: 'object',
        required: ['name', 'email', 'password', 'role'],
        properties: {
          name: { type: 'string', minLength: 2, maxLength: 120 },
          email: { type: 'string', format: 'email' },
          password: { type: 'string', minLength: 8, maxLength: 72 },
          role: { type: 'string', enum: ['student', 'instructor'] },
        },
      },
      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email' },
          password: { type: 'string', minLength: 1, maxLength: 72 },
        },
      },
      UpdateProfileRequest: {
        type: 'object',
        minProperties: 1,
        properties: {
          name: { type: 'string', minLength: 2, maxLength: 120 },
          email: { type: 'string', format: 'email' },
        },
      },
      CourseRequest: {
        type: 'object',
        required: ['title', 'description', 'category', 'level'],
        properties: {
          title: { type: 'string', minLength: 3, maxLength: 150 },
          description: { type: 'string', minLength: 10, maxLength: 5000 },
          category: { type: 'string', enum: ['Programación', 'Diseño', 'Idiomas', 'Negocios', 'Otros'] },
          level: { type: 'string', enum: ['basico', 'intermedio', 'avanzado'] },
        },
      },
      CourseStatusRequest: {
        type: 'object',
        required: ['status'],
        properties: { status: { type: 'string', enum: ['published', 'archived'] } },
      },
      CreateLessonRequest: {
        type: 'object',
        required: ['title', 'type'],
        properties: {
          title: { type: 'string', minLength: 3, maxLength: 150 },
          type: { type: 'string', enum: ['content', 'quiz'] },
          content: { type: 'string', nullable: true },
          videoUrl: { type: 'string', format: 'uri', nullable: true },
          minScore: { type: 'integer', minimum: 0, maximum: 100, nullable: true },
        },
      },
      UpdateLessonRequest: {
        type: 'object',
        required: ['title'],
        properties: {
          title: { type: 'string', minLength: 3, maxLength: 150 },
          content: { type: 'string', nullable: true },
          videoUrl: { type: 'string', format: 'uri', nullable: true },
          minScore: { type: 'integer', minimum: 0, maximum: 100, nullable: true },
        },
      },
      QuestionRequest: {
        type: 'object',
        required: ['statement', 'options', 'correctIndex'],
        properties: {
          statement: { type: 'string', minLength: 3, maxLength: 1000 },
          options: { type: 'array', minItems: 2, maxItems: 6, items: { type: 'string', minLength: 1, maxLength: 300 } },
          correctIndex: { type: 'integer', minimum: 0 },
        },
      },
      ReorderLessonsRequest: {
        type: 'object',
        required: ['lessonIds'],
        properties: {
          lessonIds: { type: 'array', minItems: 1, items: { type: 'string', format: 'uuid' } },
        },
      },
      AttemptRequest: {
        type: 'object',
        required: ['answers'],
        properties: {
          answers: { type: 'array', minItems: 1, items: { type: 'integer', minimum: 0 } },
        },
      },
    },
  },
};
