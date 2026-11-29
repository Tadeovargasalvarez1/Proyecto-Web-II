import { createInscripcionesService } from './inscripciones.service.js';

const inscripcionesService = createInscripcionesService();

export async function enroll(req, res) {
  const enrollment = await inscripcionesService.enroll(req.auth.userId, req.params.id);
  res.status(201).json({ success: true, message: 'Inscripción realizada', data: { enrollment } });
}

export async function getProgress(req, res) {
  const progress = await inscripcionesService.getProgress(req.auth.userId, req.params.id);
  res.json({ success: true, message: 'Progreso del curso', data: { progress } });
}

export async function listMine(req, res) {
  const courses = await inscripcionesService.listMine(req.auth.userId);
  res.json({ success: true, message: 'Mis cursos', data: { courses } });
}
