// /api/lecciones/:id (estudiante inscrito).
import { api } from './api.js';

export const getLesson = (id) => api.get(`/lecciones/${id}`).then((res) => res.data.data.lesson);
export const completeLesson = (id) => api.post(`/lecciones/${id}/completar`);
// answers: índice elegido en cada pregunta, en orden. Devuelve { score, passed, minScore, bestScore, attempts, attemptsLeft }.
export const submitAttempt = (id, answers) => api.post(`/lecciones/${id}/intentos`, { answers }).then((res) => res.data.data);
