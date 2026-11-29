// Editor del instructor: curso completo, lecciones y preguntas.
import { api } from './api.js';

export const getEditorCourse = (courseId) => api.get(`/instructor/cursos/${courseId}`).then((res) => res.data.data.course);

export const addLesson = (courseId, form) => api.post(`/cursos/${courseId}/lecciones`, form);
export const updateLesson = (lessonId, form) => api.put(`/lecciones/${lessonId}`, form);
export const deleteLesson = (lessonId) => api.delete(`/lecciones/${lessonId}`);
export const reorderLessons = (courseId, lessonIds) => api.patch(`/cursos/${courseId}/lecciones/orden`, { lessonIds });

export const addQuestion = (lessonId, form) => api.post(`/lecciones/${lessonId}/preguntas`, form);
export const updateQuestion = (questionId, form) => api.put(`/preguntas/${questionId}`, form);
export const deleteQuestion = (questionId) => api.delete(`/preguntas/${questionId}`);

export const getCourseSummary = (courseId) => api.get(`/instructor/cursos/${courseId}/resumen`).then((res) => res.data.data.summary);
