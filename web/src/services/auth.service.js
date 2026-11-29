// /api/auth y /api/users/me. Cada función devuelve el campo "data" de la respuesta.
import { api } from './api.js';

export const registerRequest = (form) => api.post('/auth/register', form).then((res) => res.data.data);
export const loginRequest = (form) => api.post('/auth/login', form).then((res) => res.data.data);
export const meRequest = () => api.get('/users/me').then((res) => res.data.data.user);
export const updateMeRequest = (form) => api.put('/users/me', form).then((res) => res.data.data.user);
