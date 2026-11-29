import { AppError } from '../../utils/app-error.js';
import * as defaultRepository from './lecciones.repository.js';

export const MAX_ATTEMPTS = 3;
export const DEFAULT_MIN_SCORE = 70;

// Nota de 0 a 100: porcentaje de respuestas correctas.
export function gradeAnswers(questions, answers) {
  const correct = questions.filter((question, index) => question.correctIndex === answers[index]).length;
  return Math.round((correct / questions.length) * 100);
}

// RN-01 para todo el temario de una vez: cada lección queda bloqueada si la anterior no está completada.
// lessons debe venir ordenado por posición.
export function lessonStates(lessons, completedIds) {
  return lessons.map((lesson, index) => ({
    id: lesson.id,
    title: lesson.title,
    type: lesson.type,
    position: lesson.position,
    completed: completedIds.has(lesson.id),
    locked: index > 0 && !completedIds.has(lessons[index - 1].id),
  }));
}

export function createLeccionesService({ leccionesRepository = defaultRepository } = {}) {
  // RN-01: accesible si es la primera o si la anterior está completada
  // (un cuestionario solo queda completado al aprobarlo).
  async function isUnlocked(lesson, enrollment) {
    const previous = await leccionesRepository.findPreviousLesson(lesson);
    if (!previous) return true;
    const progress = await leccionesRepository.findProgress(enrollment.id, previous.id);
    return Boolean(progress?.completed);
  }

  async function assertUnlocked(lesson, enrollment) {
    if (!(await isUnlocked(lesson, enrollment))) {
      throw new AppError('Lección bloqueada: completa la anterior primero', 403);
    }
  }

  // RF-10: contenido de la lección; si es cuestionario, preguntas sin respuestas (RN-02).
  async function getLesson(lesson, enrollment) {
    await assertUnlocked(lesson, enrollment);
    const progress = await leccionesRepository.findProgress(enrollment.id, lesson.id);
    const result = {
      id: lesson.id,
      title: lesson.title,
      type: lesson.type,
      content: lesson.content,
      videoUrl: lesson.videoUrl,
      position: lesson.position,
      completed: Boolean(progress?.completed),
    };
    if (lesson.type === 'quiz') {
      const attempts = progress?.attempts ?? 0;
      Object.assign(result, {
        minScore: lesson.minScore ?? DEFAULT_MIN_SCORE,
        attempts,
        attemptsLeft: MAX_ATTEMPTS - attempts,
        bestScore: progress?.bestScore ?? null,
        questions: await leccionesRepository.findQuestionsForStudent(lesson.id),
      });
    }
    return result;
  }

  // RF-12: marcar como completada una lección de contenido desbloqueada.
  async function complete(lesson, enrollment) {
    if (lesson.type !== 'content') throw new AppError('Un cuestionario se completa aprobándolo', 422);
    await assertUnlocked(lesson, enrollment);
    const progress = await leccionesRepository.findOrCreateProgress(enrollment.id, lesson.id);
    await leccionesRepository.markCompleted(progress);
    return { completed: true };
  }

  // RF-15: calificación en el servidor (RN-02), máximo 3 intentos y mejor nota (RN-03).
  async function submitAttempt(lesson, enrollment, answers) {
    if (lesson.type !== 'quiz') throw new AppError('Esta lección no es un cuestionario', 422);
    await assertUnlocked(lesson, enrollment);

    const questions = await leccionesRepository.findQuestionsForGrading(lesson.id);
    if (questions.length === 0) throw new AppError('El cuestionario no tiene preguntas', 422);
    if (answers.length !== questions.length) {
      throw new AppError(`Debes responder las ${questions.length} preguntas`, 422);
    }

    const minScore = lesson.minScore ?? DEFAULT_MIN_SCORE;
    const score = gradeAnswers(questions, answers);
    const passed = score >= minScore;

    const progress = await leccionesRepository.findOrCreateProgress(enrollment.id, lesson.id);
    const updated = await leccionesRepository.recordAttempt(progress.id, { score, passed, maxAttempts: MAX_ATTEMPTS });
    if (!updated) throw new AppError(`Ya usaste los ${MAX_ATTEMPTS} intentos de este cuestionario`, 409);

    // Nunca se devuelve qué respuestas eran correctas.
    return {
      score,
      passed,
      minScore,
      bestScore: updated.bestScore,
      attempts: updated.attempts,
      attemptsLeft: MAX_ATTEMPTS - updated.attempts,
    };
  }

  return { getLesson, complete, submitAttempt };
}
