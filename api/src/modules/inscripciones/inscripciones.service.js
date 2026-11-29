import { AppError } from '../../utils/app-error.js';
import * as defaultInscripcionesRepository from './inscripciones.repository.js';
import * as defaultCursosRepository from '../cursos/cursos.repository.js';

export function createInscripcionesService({
  inscripcionesRepository = defaultInscripcionesRepository,
  cursosRepository = defaultCursosRepository,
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

  return { enroll };
}
