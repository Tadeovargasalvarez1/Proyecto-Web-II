// RT-B03: carga la lección de :id y verifica que el estudiante está inscrito en su curso.
// Deja req.lesson y req.enrollment para el controlador.
import { AppError } from '../../utils/app-error.js';
import { findLessonById } from './lecciones.repository.js';
import { findEnrollment } from '../inscripciones/inscripciones.repository.js';

export async function loadEnrolledLesson(req, res, next) {
  const lesson = await findLessonById(req.params.id);
  if (!lesson) return next(new AppError('Lección no encontrada', 404));

  const enrollment = await findEnrollment(req.auth.userId, lesson.courseId);
  if (!enrollment) return next(new AppError('Debes inscribirte en el curso para ver esta lección', 403));

  req.lesson = lesson;
  req.enrollment = enrollment;
  return next();
}
