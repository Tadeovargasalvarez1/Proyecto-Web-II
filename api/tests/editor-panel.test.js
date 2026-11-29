// Reglas del editor (RF-08, RF-09, RF-14) y cálculo del panel (RF-16), sin base de datos.
import { test } from 'node:test';
import assert from 'node:assert/strict';

process.env.NODE_ENV = 'test';
const { createEditorService } = await import('../src/modules/editor/editor.service.js');
const { computeSummary } = await import('../src/modules/panel/panel.service.js');
const { questionSchema } = await import('../src/modules/editor/editor.validator.js');

function createEditor({ lessonIds = ['a', 'b', 'c'], lessonCount = 3 } = {}) {
  const calls = [];
  const repository = {
    nextPosition: async () => 4,
    createLesson: async (attributes) => attributes,
    createQuestion: async (attributes) => attributes,
    countLessons: async () => lessonCount,
    findLessonIds: async () => lessonIds,
    reorder: async (courseId, ids) => calls.push(ids),
    remove: async () => calls.push('removed'),
    update: async (record, changes) => ({ ...record, ...changes }),
  };
  return { service: createEditorService({ editorRepository: repository }), calls };
}

test('RF-08: la lección nueva va al final y solo un cuestionario guarda nota mínima', async () => {
  const { service } = createEditor();
  const quiz = await service.addLesson({ id: 'c1' }, { title: 'Quiz', type: 'quiz' });
  assert.equal(quiz.position, 4);
  assert.equal(quiz.minScore, 70);
  const content = await service.addLesson({ id: 'c1' }, { title: 'Texto', type: 'content', minScore: 90 });
  assert.equal(content.minScore, null);
});

test('RF-09: el nuevo orden debe tener todas las lecciones, sin repetir', async () => {
  const { service, calls } = createEditor();
  await assert.rejects(service.reorderLessons({ id: 'c1' }, ['a', 'b']), { statusCode: 422 });
  await assert.rejects(service.reorderLessons({ id: 'c1' }, ['a', 'a', 'b']), { statusCode: 422 });
  await assert.rejects(service.reorderLessons({ id: 'c1' }, ['a', 'b', 'x']), { statusCode: 422 });
  await service.reorderLessons({ id: 'c1' }, ['c', 'a', 'b']);
  assert.deepEqual(calls, [['c', 'a', 'b']]);
});

test('RN-05: no se borra la última lección de un curso publicado', async () => {
  const lesson = { courseId: 'c1', course: { status: 'published' } };
  await assert.rejects(createEditor({ lessonCount: 1 }).service.removeLesson(lesson), { statusCode: 409 });
  await assert.doesNotReject(createEditor({ lessonCount: 2 }).service.removeLesson(lesson));
});

test('RF-14: preguntas solo en cuestionarios y con respuesta correcta válida', async () => {
  const { service } = createEditor();
  const question = { statement: '¿Qué crea un recurso?', options: ['GET', 'POST'], correctIndex: 1 };
  await assert.rejects(service.addQuestion({ id: 'l1', type: 'content' }, question), { statusCode: 422 });
  assert.equal((await service.addQuestion({ id: 'l1', type: 'quiz' }, question)).lessonId, 'l1');
  assert.equal(questionSchema.safeParse({ ...question, correctIndex: 2 }).success, false);
});

test('RF-16: inscritos, progreso y nota promedio, y lección donde más se detienen', () => {
  const lessons = [
    { id: 'l1', type: 'content', position: 1 },
    { id: 'l2', type: 'quiz', position: 2 },
    { id: 'l3', type: 'content', position: 3 },
  ];
  // e1 terminó todo (nota 100); e2 reprobó el quiz (nota 40); e3 no empezó.
  const rows = [
    { enrollmentId: 'e1', lessonId: 'l1', completed: true, attempts: 0 },
    { enrollmentId: 'e1', lessonId: 'l2', completed: true, attempts: 1, bestScore: 100 },
    { enrollmentId: 'e1', lessonId: 'l3', completed: true, attempts: 0 },
    { enrollmentId: 'e2', lessonId: 'l1', completed: true, attempts: 0 },
    { enrollmentId: 'e2', lessonId: 'l2', completed: false, attempts: 3, bestScore: 40 },
  ];
  const summary = computeSummary(lessons, ['e1', 'e2', 'e3'], rows);

  assert.equal(summary.enrolled, 3);
  assert.equal(summary.avgProgress, 44); // (100 + 33.3 + 0) / 3
  assert.equal(summary.avgScore, 70); // (100 + 40) / 2
  assert.equal(summary.completedCourse, 1);
  assert.deepEqual(summary.lessons.map((l) => l.reached), [3, 2, 1]);
  assert.deepEqual(summary.lessons.map((l) => l.stopped), [1, 1, 0]);
  assert.equal(computeSummary(lessons, [], []).avgScore, null);
});
