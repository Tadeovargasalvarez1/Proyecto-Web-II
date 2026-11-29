// RN-07 / RT-B03: el instructor solo modifica lecciones y preguntas de sus propios cursos.
// Dejan req.lesson o req.question para el controlador.
import { AppError } from '../../utils/app-error.js';
import { findLessonWithCourse, findQuestionWithCourse } from './editor.repository.js';

export async function loadOwnLesson(req, res, next) {
  const lesson = await findLessonWithCourse(req.params.id);
  if (!lesson) return next(new AppError('Lección no encontrada', 404));
  if (lesson.course.instructorId !== req.auth.userId) return next(new AppError('No eres el dueño de este curso', 403));
  req.lesson = lesson;
  return next();
}

export async function loadOwnQuestion(req, res, next) {
  const question = await findQuestionWithCourse(req.params.id);
  if (!question) return next(new AppError('Pregunta no encontrada', 404));
  if (question.lesson.course.instructorId !== req.auth.userId) return next(new AppError('No eres el dueño de este curso', 403));
  req.question = question;
  return next();
}
