import { AppError } from '../../utils/app-error.js';
import * as defaultRepository from './editor.repository.js';
import { DEFAULT_MIN_SCORE } from '../lecciones/lecciones.service.js';

export function createEditorService({ editorRepository = defaultRepository } = {}) {
  function getCourse(course) {
    return editorRepository.findCourseForEditor(course.id);
  }

  // RF-08: la lección nueva va al final. Solo los cuestionarios tienen nota mínima.
  async function addLesson(course, data) {
    return editorRepository.createLesson({
      ...data,
      courseId: course.id,
      position: await editorRepository.nextPosition(course.id),
      minScore: data.type === 'quiz' ? data.minScore ?? DEFAULT_MIN_SCORE : null,
    });
  }

  function updateLesson(lesson, data) {
    const minScore = lesson.type === 'quiz' ? data.minScore ?? lesson.minScore : null;
    return editorRepository.update(lesson, { ...data, minScore });
  }

  // RN-05: un curso publicado no puede quedarse sin lecciones.
  async function removeLesson(lesson) {
    if (lesson.course.status === 'published' && await editorRepository.countLessons(lesson.courseId) === 1) {
      throw new AppError('Un curso publicado debe tener al menos una lección; archívalo primero', 409);
    }
    await editorRepository.remove(lesson);
  }

  // RF-09: lessonIds debe traer exactamente las lecciones del curso, en el nuevo orden.
  async function reorderLessons(course, lessonIds) {
    const current = await editorRepository.findLessonIds(course.id);
    const sameSet = lessonIds.length === current.length
      && new Set(lessonIds).size === lessonIds.length
      && lessonIds.every((id) => current.includes(id));
    if (!sameSet) throw new AppError('El orden debe incluir todas las lecciones del curso, sin repetir', 422);
    await editorRepository.reorder(course.id, lessonIds);
  }

  // RF-14: solo los cuestionarios tienen preguntas.
  async function addQuestion(lesson, data) {
    if (lesson.type !== 'quiz') throw new AppError('Solo se pueden agregar preguntas a un cuestionario', 422);
    return editorRepository.createQuestion({ ...data, lessonId: lesson.id });
  }

  function updateQuestion(question, data) {
    return editorRepository.update(question, data);
  }

  function removeQuestion(question) {
    return editorRepository.remove(question);
  }

  return { getCourse, addLesson, updateLesson, removeLesson, reorderLessons, addQuestion, updateQuestion, removeQuestion };
}
