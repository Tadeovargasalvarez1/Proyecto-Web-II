// Reglas de negocio de cursos con un repositorio en memoria (sin base de datos).
import { test } from 'node:test';
import assert from 'node:assert/strict';

process.env.NODE_ENV = 'test';
const { createCursosService } = await import('../src/modules/cursos/cursos.service.js');
const { default: app } = await import('../src/app.js');

function createFixture({ lessons = 0, enrollments = 0 } = {}) {
  const repository = {
    create: async (attributes) => ({ id: 'c1', ...attributes }),
    update: async (course, changes) => Object.assign(course, changes),
    remove: async () => {},
    countLessons: async () => lessons,
    countEnrollments: async () => enrollments,
  };
  return createCursosService({ cursosRepository: repository });
}

test('RF-06: un curso nuevo queda en borrador aunque se envíe otro estado', async () => {
  const course = await createFixture().create('u1', { title: 'Node', status: 'published' });
  assert.equal(course.status, 'draft');
  assert.equal(course.instructorId, 'u1');
});

test('RN-05: no se publica un curso sin lecciones', async () => {
  await assert.rejects(createFixture({ lessons: 0 }).changeStatus({ id: 'c1' }, 'published'), { statusCode: 422 });
  const course = await createFixture({ lessons: 1 }).changeStatus({ id: 'c1' }, 'published');
  assert.equal(course.status, 'published');
});

test('RN-06: un curso con inscritos no se elimina', async () => {
  await assert.rejects(createFixture({ enrollments: 2 }).remove({ id: 'c1' }), { statusCode: 409 });
  await assert.doesNotReject(createFixture({ enrollments: 0 }).remove({ id: 'c1' }));
});

test('crear curso exige rol instructor y validación de query', async () => {
  const server = app.listen(0);
  const { port } = server.address();
  try {
    const noToken = await fetch(`http://localhost:${port}/api/cursos`, { method: 'POST' });
    assert.equal(noToken.status, 401);

    const badQuery = await fetch(`http://localhost:${port}/api/cursos?page=0`);
    assert.equal(badQuery.status, 422);
    assert.equal((await badQuery.json()).error.details[0].field, 'page');
  } finally {
    server.close();
  }
});
