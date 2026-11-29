import { getErrorMessage, getFieldErrors } from '../services/api.js';

// Pinta en cada campo los errores de validación de la API y devuelve el mensaje general (RT-F05).
export function showApiErrors(error, setError) {
  getFieldErrors(error).forEach(({ field, message }) => setError(field, { message }));
  return getErrorMessage(error);
}
