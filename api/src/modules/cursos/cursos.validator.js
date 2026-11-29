import { z } from 'zod';

export const CATEGORIES = ['Programación', 'Diseño', 'Idiomas', 'Negocios', 'Otros'];
export const LEVELS = ['basico', 'intermedio', 'avanzado'];

export const idParamsSchema = z.object({ id: z.uuid('Identificador inválido') });

// GET /cursos?q=&categoria=&page=&limit=
export const catalogQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  categoria: z.enum(CATEGORIES).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(9),
});

export const courseBodySchema = z.object({
  title: z.string().trim().min(3, 'El título debe tener al menos 3 caracteres').max(150),
  description: z.string().trim().min(10, 'La descripción debe tener al menos 10 caracteres').max(5000),
  category: z.enum(CATEGORIES, 'Categoría inválida'),
  level: z.enum(LEVELS, 'Nivel inválido'),
});

export const statusBodySchema = z.object({
  status: z.enum(['published', 'archived'], 'El estado debe ser published o archived'),
});
