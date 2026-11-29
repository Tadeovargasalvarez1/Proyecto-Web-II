// RF-13: "Mis cursos" con porcentaje, con repositorios en memoria.
import { test } from 'node:test';
import assert from 'node:assert/strict';

process.env.NODE_ENV = 'test';
const { createInscripcionesService } = await import('../src/modules/inscripciones/inscripciones.service.js');

test('RF-13: cada curso inscrito trae su porcentaje de avance', async () => {
  const lessons = [1, 2, 3, 4].map((position) => ({ id: `l${position}`, title: `L${position}`, type: 'content', position }));
  const service = createInscripcionesService({
    inscripcionesRepository: {
      findStudentEnrollments: async () => [
        { id: 'e1', courseId: 'c1', course: { id: 'c1', title: 'Node' } },
        { id: 'e2', courseId: 'c2', course: { id: 'c2', title: 'React' } },
      ],
    },
    leccionesRepository: {
      findCourseLessons: async () => lessons,
      findCompletedLessonIds: async (enrollmentId) => new Set(enrollmentId === 'e1' ? ['l1'] : []),
    },
  });

  const [node, react] = await service.listMine('u1');
  assert.deepEqual({ ...node, course: node.course.title }, { course: 'Node', total: 4, completed: 1, percent: 25 });
  assert.equal(react.percent, 0);
});
