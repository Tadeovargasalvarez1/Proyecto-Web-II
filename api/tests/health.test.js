// Prueba de humo del endpoint de salud con el test runner nativo de Node (sin dependencias extra).
import { test } from 'node:test';
import assert from 'node:assert/strict';

process.env.NODE_ENV = 'test';
const { default: app } = await import('../src/app.js');

test('GET /api/health responde correctamente', async () => {
  const server = app.listen(0);
  const { port } = server.address();
  try {
    const res = await fetch(`http://localhost:${port}/api/health`);
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { success: true, message: 'MiniAula API funcionando correctamente' });
  } finally {
    server.close();
  }
});

test('Swagger UI y OpenAPI exponen los endpoints actuales', async () => {
  const server = app.listen(0);
  const { port } = server.address();
  try {
    const docs = await fetch(`http://localhost:${port}/api/docs/`);
    assert.equal(docs.status, 200);
    assert.match(docs.headers.get('content-type'), /text\/html/);
    assert.match(docs.headers.get('content-security-policy'), /script-src 'self' 'unsafe-inline'/);

    const uiAsset = await fetch(`http://localhost:${port}/api/docs/swagger-ui-bundle.js`);
    assert.equal(uiAsset.status, 200);
    assert.match(uiAsset.headers.get('content-type'), /javascript/);

    const response = await fetch(`http://localhost:${port}/api/openapi.json`);
    assert.equal(response.status, 200);
    const specification = await response.json();
    assert.equal(specification.openapi, '3.0.3');
    assert.equal(specification.servers[0].url, '/api');
    assert.deepEqual(
      Object.fromEntries(
        Object.entries(specification.paths)
          .map(([path, operations]) => [path, Object.keys(operations).sort()])
          .sort(([pathA], [pathB]) => pathA.localeCompare(pathB)),
      ),
      {
        '/auth/login': ['post'],
        '/auth/register': ['post'],
        '/cursos': ['get', 'post'],
        '/cursos/{id}': ['delete', 'get', 'put'],
        '/cursos/{id}/estado': ['patch'],
        '/cursos/{id}/inscripcion': ['post'],
        '/cursos/{id}/lecciones': ['post'],
        '/cursos/{id}/lecciones/orden': ['patch'],
        '/cursos/{id}/progreso': ['get'],
        '/health': ['get'],
        '/instructor/cursos': ['get'],
        '/instructor/cursos/{id}': ['get'],
        '/instructor/cursos/{id}/resumen': ['get'],
        '/inscripciones/mias': ['get'],
        '/lecciones/{id}': ['delete', 'get', 'put'],
        '/lecciones/{id}/completar': ['post'],
        '/lecciones/{id}/intentos': ['post'],
        '/lecciones/{id}/preguntas': ['post'],
        '/preguntas/{id}': ['delete', 'put'],
        '/users/me': ['get', 'put'],
      },
    );
    assert.deepEqual(specification.paths['/users/me'].get.security, [{ bearerAuth: [] }]);
  } finally {
    server.close();
  }
});
