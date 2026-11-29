import { z } from 'zod';
import { emailSchema, nameSchema } from '../auth/auth.validator.js';

export const updateProfileSchema = z.object({
  name: nameSchema.optional(),
  email: emailSchema.optional(),
}).refine((data) => Object.keys(data).length > 0, 'Envía al menos un campo para actualizar');
