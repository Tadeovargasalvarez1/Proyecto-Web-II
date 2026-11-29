import { Router } from 'express';
import { getSummary } from './panel.controller.js';
import { loadOwnCourse } from '../cursos/cursos.middleware.js';
import { idParamsSchema } from '../cursos/cursos.validator.js';
import { requireAuth, requireRole } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';

const router = Router();

router.get('/instructor/cursos/:id/resumen', requireAuth, requireRole('instructor'), validate({ params: idParamsSchema }), loadOwnCourse, getSummary);

export default router;
