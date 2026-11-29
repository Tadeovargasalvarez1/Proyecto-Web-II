import { z } from 'zod';

// POST /lecciones/:id/intentos → { answers: [índice elegido en la pregunta 1, en la 2, ...] }
export const attemptBodySchema = z.object({
  answers: z.array(z.number().int().min(0), 'answers debe ser una lista de índices').min(1, 'Envía al menos una respuesta'),
});
