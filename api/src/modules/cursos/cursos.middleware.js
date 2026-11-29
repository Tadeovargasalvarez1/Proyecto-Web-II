// RN-07 / RT-B03: carga el curso de :id y verifica que el instructor autenticado es su dueño.
// Deja el curso en req.course para el controlador.
import { AppError } from '../../utils/app-error.js';
import { findById } from './cursos.repository.js';

export async function loadOwnCourse(req, res, next) {
  const course = await findById(req.params.id);
  if (!course) return next(new AppError('Curso no encontrado', 404));
  if (course.instructorId !== req.auth.userId) return next(new AppError('No eres el dueño de este curso', 403));
  req.course = course;
  return next();
}
