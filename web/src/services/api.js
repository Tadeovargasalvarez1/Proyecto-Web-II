// Cliente Axios único: adjunta el JWT y cierra sesión ante un 401 (RT-F03).
import axios from 'axios';

export const TOKEN_KEY = 'miniaula_token';
export const LOGOUT_EVENT = 'miniaula:logout';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Un 401 con sesión abierta significa token vencido o inválido: AuthContext escucha este evento.
    if (error.response?.status === 401 && localStorage.getItem(TOKEN_KEY)) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event(LOGOUT_EVENT));
    }
    return Promise.reject(error);
  },
);

// Mensaje de error que envía la API ({ error: { message } }), o uno genérico.
export const getErrorMessage = (error) => error.response?.data?.error?.message || 'No se pudo conectar con el servidor';

// Errores por campo ({ error: { details: [{ field, message }] } }) para mostrarlos en el formulario.
export const getFieldErrors = (error) => error.response?.data?.error?.details || [];

export const getHealth = () => api.get('/health').then((res) => res.data);
