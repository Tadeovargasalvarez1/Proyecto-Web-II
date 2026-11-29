import { Enrollment, Progress } from '../../models/index.js';
import { findCourseLessons } from '../lecciones/lecciones.repository.js';

export const findLessons = findCourseLessons;

export async function findEnrollmentIds(courseId) {
  const rows = await Enrollment.findAll({ where: { courseId }, attributes: ['id'] });
  return rows.map((row) => row.id);
}

// Progreso de todos los inscritos del curso.
export function findProgressRows(courseId) {
  return Progress.findAll({
    attributes: ['enrollmentId', 'lessonId', 'completed', 'attempts', 'bestScore'],
    include: [{ model: Enrollment, as: 'enrollment', attributes: [], where: { courseId } }],
    raw: true,
  });
}
