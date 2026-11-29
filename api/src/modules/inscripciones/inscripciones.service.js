import { AppError } from '../../utils/app-error.js';
import * as defaultInscripcionesRepository from './inscripciones.repository.js';
import * as defaultCursosRepository from '../cursos/cursos.repository.js';
import * as defaultLeccionesRepository from '../lecciones/lecciones.repository.js';
import { lessonStates } from '../lecciones/lecciones.service.js';

export function createInscripcionesService({
  inscripcionesRepository = defaultInscripcionesRepository,
  cursosRepository = defaultCursosRepository,
  leccionesRepository = defaultLeccionesRepository,
} = {}) {
  // RF-11: solo se inscribe en cursos publicados. RN-04: una sola vez por curso.
  async function enroll(studentId, courseId) {
    const course = await cursosRepository.findById(courseId);
    if (!course || course.status !== 'published') throw new AppError('Curso no encontrado', 404);

    if (await inscripcionesRepository.findEnrollment(studentId, courseId)) {
      throw new AppError('Ya estás inscrito en este curso', 409);
    }
    try {
      return await inscripcionesRepository.createEnrollment(studentId, courseId);
    } catch (error) {
      // El índice único resuelve dos inscripciones simultáneas.
      if (error.name === 'SequelizeUniqueConstraintError') throw new AppError('Ya estás inscrito en este curso', 409);
      throw error;
    }
  }

  // Progreso del estudiante en un curso: estado de cada lección y porcentaje.
  // RN-08: siempre el del propio estudiante (studentId sale del token).
  async function getProgress(studentId, courseId) {
    const enrollment = await inscripcionesRepository.findEnrollment(studentId, courseId);
    if (!enrollment) throw new AppError('No estás inscrito en este curso', 403);

    const lessons = await leccionesRepository.findCourseLessons(courseId);
    const completedIds = await leccionesRepository.findCompletedLessonIds(enrollment.id);
    const states = lessonStates(lessons, completedIds);
    const completed = states.filter((lesson) => lesson.completed).length;

    return {
      courseId,
      total: states.length,
      completed,
      percent: states.length ? Math.round((completed / states.length) * 100) : 0,
      lessons: states,
    };
  }

  return { enroll, getProgress };
}
