// Router raíz: monta el router de cada módulo bajo /api.
import { Router } from 'express';
import { getHealth } from './modules/health/health.controller.js';
import authRoutes from './modules/auth/auth.routes.js';
import usersRoutes from './modules/users/users.routes.js';
import cursosRoutes from './modules/cursos/cursos.routes.js';
import inscripcionesRoutes from './modules/inscripciones/inscripciones.routes.js';
import leccionesRoutes from './modules/lecciones/lecciones.routes.js';

const router = Router();

router.get('/health', getHealth);
router.use('/auth', authRoutes);
router.use('/users', usersRoutes);
router.use('/', cursosRoutes); // /cursos y /instructor/cursos
router.use('/', inscripcionesRoutes); // /cursos/:id/inscripcion
router.use('/', leccionesRoutes); // /lecciones/:id

export default router;
