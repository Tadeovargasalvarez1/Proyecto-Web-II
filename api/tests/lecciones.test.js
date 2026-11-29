// RN-01, RN-02 y RN-03 con un repositorio en memoria (sin base de datos).
import { test } from 'node:test';
import assert from 'node:assert/strict';

process.env.NODE_ENV = 'test';
const { createLeccionesService, gradeAnswers, lessonStates } = await import('../src/modules/lecciones/lecciones.service.js');

// Curso: 1) contenido  2) cuestionario de 2 preguntas (correctas: 1 y 0, nota mínima 100)  3) contenido
const lessons = [
  { id: 'l1', courseId: 'c1', position: 1, type: 'content', title: 'Intro', content: 'Texto' },
  { id: 'l2', courseId: 'c1', position: 2, type: 'quiz', title: 'Quiz', minScore: 100 },
  { id: 'l3', courseId: 'c1', position: 3, type: 'content', title: 'Final', content: 'Texto' },
];
const questions = [
  { id: 'q1', statement: '¿A?', options: ['x', 'y'], correctIndex: 1 },
  { id: 'q2', statement: '¿B?', options: ['x', 'y'], correctIndex: 0 },
];
const enrollment = { id: 'e1' };

function createFixture() {
  const progress = new Map(); // lessonId → { id, completed, attempts, bestScore }
  const repository = {
    findPreviousLesson: async (lesson) => lessons.filter((l) => l.position < lesson.position).at(-1) || null,
    findProgress: async (enrollmentId, lessonId) => progress.get(lessonId) || null,
    findOrCreateProgress: async (enrollmentId, lessonId) => {
      if (!progress.has(lessonId)) progress.set(lessonId, { id: lessonId, completed: false, attempts: 0, bestScore: null });
      return progress.get(lessonId);
    },
    markCompleted: async (row) => Object.assign(row, { completed: true }),
    findQuestionsForStudent: async () => questions.map(({ id, statement, options }) => ({ id, statement, options })),
    findQuestionsForGrading: async () => questions.map(({ id, correctIndex }) => ({ id, correctIndex })),
    recordAttempt: async (id, { score, passed, maxAttempts }) => {
      const row = progress.get(id);
      if (row.attempts >= maxAttempts) return null;
      row.attempts += 1;
      row.bestScore = Math.max(row.bestScore ?? 0, score);
      row.completed = row.completed || passed;
      return row;
    },
  };
  return createLeccionesService({ leccionesRepository: repository });
}

test('RN-01: la primera lección está abierta y la siguiente bloqueada hasta completarla', async () => {
  const service = createFixture();
  assert.equal((await service.getLesson(lessons[0], enrollment)).content, 'Texto');
  await assert.rejects(service.getLesson(lessons[1], enrollment), { statusCode: 403 });

  await service.complete(lessons[0], enrollment);
  assert.equal((await service.getLesson(lessons[1], enrollment)).type, 'quiz');
});

test('RN-01: tras un cuestionario, la siguiente lección solo se abre al aprobarlo', async () => {
  const service = createFixture();
  await service.complete(lessons[0], enrollment);

  await service.submitAttempt(lessons[1], enrollment, [0, 0]); // 50: reprobado
  await assert.rejects(service.getLesson(lessons[2], enrollment), { statusCode: 403 });
  await assert.rejects(service.complete(lessons[2], enrollment), { statusCode: 403 });

  await service.submitAttempt(lessons[1], enrollment, [1, 0]); // 100: aprobado
  assert.equal((await service.getLesson(lessons[2], enrollment)).title, 'Final');
});

test('RN-02: las preguntas llegan sin respuesta correcta y la nota se calcula en el servidor', async () => {
  const service = createFixture();
  await service.complete(lessons[0], enrollment);

  const quiz = await service.getLesson(lessons[1], enrollment);
  assert.equal(JSON.stringify(quiz).includes('correctIndex'), false);

  const result = await service.submitAttempt(lessons[1], enrollment, [1, 1]);
  assert.equal(result.score, 50);
  assert.equal(result.passed, false);
  assert.equal(JSON.stringify(result).includes('correctIndex'), false);
  assert.equal(gradeAnswers(questions, [1, 0]), 100);
});

test('RN-03: máximo 3 intentos y se guarda la mejor nota', async () => {
  const service = createFixture();
  await service.complete(lessons[0], enrollment);

  await service.submitAttempt(lessons[1], enrollment, [1, 0]); // 100
  const second = await service.submitAttempt(lessons[1], enrollment, [0, 1]); // 0
  assert.equal(second.bestScore, 100);
  const third = await service.submitAttempt(lessons[1], enrollment, [1, 1]); // 50
  assert.equal(third.attemptsLeft, 0);
  assert.equal(third.bestScore, 100);

  await assert.rejects(service.submitAttempt(lessons[1], enrollment, [1, 0]), { statusCode: 409 });
});

test('validaciones: cuestionario incompleto y completar un cuestionario', async () => {
  const service = createFixture();
  await service.complete(lessons[0], enrollment);
  await assert.rejects(service.submitAttempt(lessons[1], enrollment, [1]), { statusCode: 422 });
  await assert.rejects(service.complete(lessons[1], enrollment), { statusCode: 422 });
});

test('RN-01 en el temario: solo la siguiente a una completada queda abierta', () => {
  const states = lessonStates(lessons, new Set(['l1']));
  assert.deepEqual(states.map((l) => [l.completed, l.locked]), [[true, false], [false, false], [false, true]]);
  assert.equal(lessonStates(lessons, new Set())[1].locked, true);
});
