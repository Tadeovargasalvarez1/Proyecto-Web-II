import { z } from 'zod';

// bcrypt solo usa los primeros 72 bytes; se rechaza lo que se truncaría.
export const passwordSchema = z.string()
  .min(8, 'La contraseña debe tener al menos 8 caracteres')
  .refine((password) => Buffer.byteLength(password, 'utf8') <= 72, 'La contraseña no puede superar 72 bytes');

export const nameSchema = z.string().trim().min(2, 'El nombre debe tener al menos 2 caracteres').max(120);
export const emailSchema = z.string().trim().pipe(z.email('Correo inválido')).transform((email) => email.toLowerCase());

export const registerSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
  role: z.enum(['student', 'instructor'], 'El rol debe ser student o instructor'),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string()
    .min(1, 'La contraseña es obligatoria')
    .refine((password) => Buffer.byteLength(password, 'utf8') <= 72, 'La contraseña no puede superar 72 bytes'),
});
