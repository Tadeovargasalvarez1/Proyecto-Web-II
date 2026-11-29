// /api/cursos/:id/inscripcion y /api/cursos/:id/progreso (estudiante).
import { api } from './api.js';

export const enrollInCourse = (courseId) => api.post(`/cursos/${courseId}/inscripcion`).then((res) => res.data.data.enrollment);
export const getCourseProgress = (courseId) => api.get(`/cursos/${courseId}/progreso`).then((res) => res.data.data.progress);
