import { AppError } from '../../utils/app-error.js';
import * as defaultRepository from './cursos.repository.js';

export function createCursosService({ cursosRepository = defaultRepository } = {}) {
  // RF-04: catálogo paginado, solo cursos publicados (RN-05).
  async function listCatalog(query) {
    const { rows, count } = await cursosRepository.findPublished(query);
    return {
      items: rows,
      page: query.page,
      limit: query.limit,
      total: count,
      totalPages: Math.ceil(count / query.limit),
    };
  }

  // RF-05: detalle con temario. Un curso no publicado no existe para el público.
  async function getDetail(id) {
    const course = await cursosRepository.findWithSyllabus(id);
    if (!course || course.status !== 'published') throw new AppError('Curso no encontrado', 404);
    return course;
  }

  function listByInstructor(instructorId) {
    return cursosRepository.findByInstructor(instructorId);
  }

  // RF-06: todo curso nuevo queda en borrador.
  function create(instructorId, data) {
    return cursosRepository.create({ ...data, instructorId, status: 'draft' });
  }

  function update(course, data) {
    return cursosRepository.update(course, data);
  }

  // RN-06: un curso con inscritos no se elimina, solo se archiva.
  async function remove(course) {
    if (await cursosRepository.countEnrollments(course.id) > 0) {
      throw new AppError('El curso tiene inscritos; archívalo en lugar de eliminarlo', 409);
    }
    await cursosRepository.remove(course);
  }

  // RF-07 + RN-05: no se publica un curso sin al menos una lección.
  async function changeStatus(course, status) {
    if (status === 'published' && await cursosRepository.countLessons(course.id) === 0) {
      throw new AppError('No se puede publicar un curso sin lecciones', 422);
    }
    return cursosRepository.update(course, { status });
  }

  return { listCatalog, getDetail, listByInstructor, create, update, remove, changeStatus };
}
