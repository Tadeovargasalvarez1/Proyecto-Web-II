import { Router } from 'express';
import * as controller from './cursos.controller.js';
import { loadOwnCourse } from './cursos.middleware.js';
import { catalogQuerySchema, courseBodySchema, idParamsSchema, statusBodySchema } from './cursos.validator.js';
import { requireAuth, requireRole } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';

const router = Router();
const instructor = [requireAuth, requireRole('instructor')];
const ownCourse = [...instructor, validate({ params: idParamsSchema }), loadOwnCourse];

// Público
router.get('/cursos', validate({ query: catalogQuerySchema }), controller.listCatalog);
router.get('/cursos/:id', validate({ params: idParamsSchema }), controller.getDetail);

// Instructor
router.get('/instructor/cursos', instructor, controller.listMine);
router.post('/cursos', instructor, validate({ body: courseBodySchema }), controller.create);

// Instructor dueño del curso
router.put('/cursos/:id', ownCourse, validate({ body: courseBodySchema }), controller.update);
router.delete('/cursos/:id', ownCourse, controller.remove);
router.patch('/cursos/:id/estado', ownCourse, validate({ body: statusBodySchema }), controller.changeStatus);

export default router;
