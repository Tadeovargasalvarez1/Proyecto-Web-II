import { z } from 'zod';

// Campos vacíos de un formulario ('') se guardan como null.
const optionalText = z.string().trim().max(20000).transform((value) => value || null).nullish();
const optionalUrl = z.union([z.url('URL de video inválida'), z.literal('')]).transform((value) => value || null).nullish();

const lessonFields = {
  title: z.string().trim().min(3, 'El título debe tener al menos 3 caracteres').max(150),
  content: optionalText,
  videoUrl: optionalUrl,
  minScore: z.coerce.number().int().min(0, 'La nota mínima va de 0 a 100').max(100, 'La nota mínima va de 0 a 100').nullish(),
};

export const createLessonSchema = z.object({
  ...lessonFields,
  type: z.enum(['content', 'quiz'], 'El tipo debe ser content o quiz'),
});

// El tipo no se cambia al editar: una lección de contenido no puede volverse cuestionario con progreso ya guardado.
export const updateLessonSchema = z.object(lessonFields);

export const reorderSchema = z.object({
  lessonIds: z.array(z.uuid('Identificador inválido')).min(1, 'Envía el nuevo orden de las lecciones'),
});

export const questionSchema = z.object({
  statement: z.string().trim().min(3, 'El enunciado debe tener al menos 3 caracteres').max(1000),
  options: z.array(z.string().trim().min(1, 'Ninguna opción puede estar vacía').max(300))
    .min(2, 'Debe haber al menos 2 opciones').max(6, 'Máximo 6 opciones'),
  correctIndex: z.number().int().min(0),
}).refine((data) => data.correctIndex < data.options.length, {
  message: 'La respuesta correcta debe ser una de las opciones',
  path: ['correctIndex'],
});
