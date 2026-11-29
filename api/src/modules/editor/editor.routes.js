// Editor del instructor: lecciones (RF-08, RF-09) y preguntas (RF-14) de sus propios cursos.
import { Router } from 'express';
import * as controller from './editor.controller.js';
import { loadOwnLesson, loadOwnQuestion } from './editor.middleware.js';
import { createLessonSchema, questionSchema, reorderSchema, updateLessonSchema } from './editor.validator.js';
import { loadOwnCourse } from '../cursos/cursos.middleware.js';
import { idParamsSchema } from '../cursos/cursos.validator.js';
import { requireAuth, requireRole } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';

const router = Router();
const instructor = [requireAuth, requireRole('instructor'), validate({ params: idParamsSchema })];
const ownCourse = [...instructor, loadOwnCourse];
const ownLesson = [...instructor, loadOwnLesson];
const ownQuestion = [...instructor, loadOwnQuestion];

router.get('/instructor/cursos/:id', ownCourse, controller.getCourse);

router.post('/cursos/:id/lecciones', ownCourse, validate({ body: createLessonSchema }), controller.addLesson);
router.patch('/cursos/:id/lecciones/orden', ownCourse, validate({ body: reorderSchema }), controller.reorderLessons);
router.put('/lecciones/:id', ownLesson, validate({ body: updateLessonSchema }), controller.updateLesson);
router.delete('/lecciones/:id', ownLesson, controller.removeLesson);

router.post('/lecciones/:id/preguntas', ownLesson, validate({ body: questionSchema }), controller.addQuestion);
router.put('/preguntas/:id', ownQuestion, validate({ body: questionSchema }), controller.updateQuestion);
router.delete('/preguntas/:id', ownQuestion, controller.removeQuestion);

export default router;
