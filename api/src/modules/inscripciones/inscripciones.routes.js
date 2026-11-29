import { Router } from 'express';
import { enroll, getProgress, listMine } from './inscripciones.controller.js';
import { idParamsSchema } from '../cursos/cursos.validator.js';
import { requireAuth, requireRole } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';

const router = Router();
const student = [requireAuth, requireRole('student'), validate({ params: idParamsSchema })];

router.get('/inscripciones/mias', requireAuth, requireRole('student'), listMine);
router.post('/cursos/:id/inscripcion', student, enroll);
router.get('/cursos/:id/progreso', student, getProgress);

export default router;
