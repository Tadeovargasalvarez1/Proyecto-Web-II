// /api/inscripciones/mias, /api/cursos/:id/inscripcion y /api/cursos/:id/progreso (estudiante).
import { api } from './api.js';

export const enrollInCourse = (courseId) => api.post(`/cursos/${courseId}/inscripcion`).then((res) => res.data.data.enrollment);
export const getCourseProgress = (courseId) => api.get(`/cursos/${courseId}/progreso`).then((res) => res.data.data.progress);

// RF-13: [{ course, total, completed, percent }]
export const getMyEnrollments = () => api.get('/inscripciones/mias').then((res) => res.data.data.courses);
