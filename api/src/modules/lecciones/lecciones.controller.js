import { createLeccionesService } from './lecciones.service.js';

const leccionesService = createLeccionesService();

export async function getLesson(req, res) {
  const lesson = await leccionesService.getLesson(req.lesson, req.enrollment);
  res.json({ success: true, message: 'Lección', data: { lesson } });
}

export async function complete(req, res) {
  const data = await leccionesService.complete(req.lesson, req.enrollment);
  res.json({ success: true, message: 'Lección completada', data });
}

export async function submitAttempt(req, res) {
  const result = await leccionesService.submitAttempt(req.lesson, req.enrollment, req.body.answers);
  res.status(201).json({ success: true, message: result.passed ? 'Aprobado' : 'No aprobado', data: result });
}
