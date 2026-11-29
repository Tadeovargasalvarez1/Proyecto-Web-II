import { Router } from 'express';
import { enroll } from './inscripciones.controller.js';
import { idParamsSchema } from '../cursos/cursos.validator.js';
import { requireAuth, requireRole } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';

const router = Router();

router.post('/cursos/:id/inscripcion', requireAuth, requireRole('student'), validate({ params: idParamsSchema }), enroll);

export default router;
