import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { login, register } from './auth.controller.js';
import { loginSchema, registerSchema } from './auth.validator.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { AppError } from '../../utils/app-error.js';

const router = Router();

const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (req, res, next) => next(new AppError('Demasiados intentos; vuelve a intentarlo más tarde', 429)),
});

router.post('/register', authRateLimit, validate({ body: registerSchema }), register);
router.post('/login', authRateLimit, validate({ body: loginSchema }), login);

export default router;
