// Valida body, params y query con esquemas Zod antes de llegar al controlador.
// Uso: validate({ body: schema, params: schema, query: schema })
import { AppError } from '../utils/app-error.js';

export function validate(schemas) {
  return (req, res, next) => {
    for (const [part, schema] of Object.entries(schemas)) {
      const result = schema.safeParse(req[part]);
      if (!result.success) {
        const details = result.error.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message }));
        return next(new AppError('Datos inválidos', 422, details));
      }
      // En Express 5 req.query es de solo lectura; se redefine con los datos ya validados.
      Object.defineProperty(req, part, { value: result.data, writable: true, configurable: true, enumerable: true });
    }
    return next();
  };
}
