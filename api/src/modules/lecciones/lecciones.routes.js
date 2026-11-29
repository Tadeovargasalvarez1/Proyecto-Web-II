import { Router } from 'express';
import * as controller from './lecciones.controller.js';
import { loadEnrolledLesson } from './lecciones.middleware.js';
import { attemptBodySchema } from './lecciones.validator.js';
import { idParamsSchema } from '../cursos/cursos.validator.js';
import { requireAuth, requireRole } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';

const router = Router();

// Estudiante inscrito en el curso de la lección.
const enrolledStudent = [requireAuth, requireRole('student'), validate({ params: idParamsSchema }), loadEnrolledLesson];

router.get('/lecciones/:id', enrolledStudent, controller.getLesson);
router.post('/lecciones/:id/completar', enrolledStudent, controller.complete);
router.post('/lecciones/:id/intentos', enrolledStudent, validate({ body: attemptBodySchema }), controller.submitAttempt);

export default router;
