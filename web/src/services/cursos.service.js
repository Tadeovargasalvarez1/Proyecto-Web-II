// /api/cursos y /api/instructor/cursos.
import { api } from './api.js';

// params: { q, categoria, page, limit }
export const getCatalog = (params) => api.get('/cursos', { params }).then((res) => res.data.data);
export const getCourse = (id) => api.get(`/cursos/${id}`).then((res) => res.data.data.course);

export const getMyCourses = () => api.get('/instructor/cursos').then((res) => res.data.data.courses);
export const createCourse = (form) => api.post('/cursos', form).then((res) => res.data.data.course);
export const updateCourse = (id, form) => api.put(`/cursos/${id}`, form).then((res) => res.data.data.course);
export const deleteCourse = (id) => api.delete(`/cursos/${id}`);
export const changeCourseStatus = (id, status) => api.patch(`/cursos/${id}/estado`, { status }).then((res) => res.data.data.course);
