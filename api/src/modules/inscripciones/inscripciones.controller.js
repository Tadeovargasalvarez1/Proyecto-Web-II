import { createInscripcionesService } from './inscripciones.service.js';

const inscripcionesService = createInscripcionesService();

export async function enroll(req, res) {
  const enrollment = await inscripcionesService.enroll(req.auth.userId, req.params.id);
  res.status(201).json({ success: true, message: 'Inscripción realizada', data: { enrollment } });
}
