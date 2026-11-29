// /api/lecciones/:id (estudiante inscrito).
import { api } from './api.js';

export const getLesson = (id) => api.get(`/lecciones/${id}`).then((res) => res.data.data.lesson);
export const completeLesson = (id) => api.post(`/lecciones/${id}/completar`);
