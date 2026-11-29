// Router raíz: monta el router de cada módulo bajo /api.
import { Router } from 'express';
import { getHealth } from './modules/health/health.controller.js';
import authRoutes from './modules/auth/auth.routes.js';
import usersRoutes from './modules/users/users.routes.js';
import cursosRoutes from './modules/cursos/cursos.routes.js';
import editorRoutes from './modules/editor/editor.routes.js';
import inscripcionesRoutes from './modules/inscripciones/inscripciones.routes.js';
import leccionesRoutes from './modules/lecciones/lecciones.routes.js';
import panelRoutes from './modules/panel/panel.routes.js';

const router = Router();

router.get('/health', getHealth);
router.use('/auth', authRoutes);
router.use('/users', usersRoutes);
router.use('/', cursosRoutes); // catálogo y cursos: /cursos, /instructor/cursos
router.use('/', editorRoutes); // instructor: lecciones y preguntas
router.use('/', inscripcionesRoutes); // estudiante: inscripción y progreso
router.use('/', leccionesRoutes); // estudiante: ver, completar y rendir lecciones
router.use('/', panelRoutes); // instructor: /instructor/cursos/:id/resumen

export default router;
