// Cliente Axios único. Adjunta el JWT guardado a cada petición.
import axios from 'axios';

export const TOKEN_KEY = 'miniaula_token';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Devuelve el mensaje de error que envía la API, o uno genérico.
export const getErrorMessage = (error) => error.response?.data?.message || 'No se pudo conectar con el servidor';

export const getHealth = () => api.get('/health').then((res) => res.data);
