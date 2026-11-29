// Manejo centralizado de errores con formato único: { error: { code, message, details } }.
import { AppError } from '../utils/app-error.js';

export function notFoundHandler(req, res, next) {
  next(new AppError(`Ruta no encontrada: ${req.method} ${req.originalUrl}`, 404));
}

// Express identifica el manejador de errores por sus 4 parámetros.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  // JSON mal formado en el body.
  if (err.type === 'entity.parse.failed') err = new AppError('El cuerpo de la petición no es JSON válido', 400);

  if (!(err instanceof AppError)) {
    console.error(err);
    err = new AppError('Error interno del servidor', 500);
    err.code = 'INTERNAL_ERROR';
  }

  res.status(err.statusCode).json({
    error: { code: err.code, message: err.message, details: err.details },
  });
}
