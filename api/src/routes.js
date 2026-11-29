// Router raíz: monta el router de cada módulo bajo /api.
import { Router } from 'express';
import { getHealth } from './modules/health/health.controller.js';
import authRoutes from './modules/auth/auth.routes.js';
import usersRoutes from './modules/users/users.routes.js';
import cursosRoutes from './modules/cursos/cursos.routes.js';

const router = Router();

router.get('/health', getHealth);
router.use('/auth', authRoutes);
router.use('/users', usersRoutes);
router.use('/', cursosRoutes); // /cursos y /instructor/cursos

export default router;
