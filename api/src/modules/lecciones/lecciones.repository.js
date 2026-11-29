import { Op, literal } from 'sequelize';
import { Lesson, Progress, Question } from '../../models/index.js';

export function findLessonById(id) {
  return Lesson.findByPk(id);
}

// La lección inmediatamente anterior en el mismo curso (o null si es la primera).
export function findPreviousLesson(lesson) {
  return Lesson.findOne({
    where: { courseId: lesson.courseId, position: { [Op.lt]: lesson.position } },
    order: [['position', 'DESC']],
  });
}

// Temario del curso en orden, sin contenido.
export function findCourseLessons(courseId) {
  return Lesson.findAll({ where: { courseId }, attributes: ['id', 'title', 'type', 'position'], order: [['position', 'ASC']] });
}

export async function findCompletedLessonIds(enrollmentId) {
  const rows = await Progress.findAll({ where: { enrollmentId, completed: true }, attributes: ['lessonId'] });
  return new Set(rows.map((row) => row.lessonId));
}

export function findProgress(enrollmentId, lessonId) {
  return Progress.findOne({ where: { enrollmentId, lessonId } });
}

export async function findOrCreateProgress(enrollmentId, lessonId) {
  const [progress] = await Progress.findOrCreate({ where: { enrollmentId, lessonId } });
  return progress;
}

export function markCompleted(progress) {
  return progress.update({ completed: true });
}

// RN-02: lo que ve el estudiante, sin el índice correcto.
export function findQuestionsForStudent(lessonId) {
  return Question.findAll({ where: { lessonId }, attributes: ['id', 'statement', 'options'], order: [['createdAt', 'ASC']] });
}

// Solo para calificar en el servidor.
export function findQuestionsForGrading(lessonId) {
  return Question.findAll({ where: { lessonId }, attributes: ['id', 'correctIndex'], order: [['createdAt', 'ASC']] });
}

// RN-03 en una sola sentencia atómica: solo suma el intento si quedan intentos,
// guarda la mejor nota y marca la lección como completada si aprobó.
// Devuelve el progreso actualizado o null si ya no quedaban intentos.
export async function recordAttempt(progressId, { score, passed, maxAttempts }) {
  const [count, rows] = await Progress.update({
    attempts: literal('attempts + 1'),
    bestScore: literal(`GREATEST(COALESCE(best_score, 0), ${Number(score)})`),
    completed: literal(passed ? 'true' : 'completed'),
  }, {
    where: { id: progressId, attempts: { [Op.lt]: maxAttempts } },
    returning: true,
  });
  return count === 0 ? null : rows[0];
}
