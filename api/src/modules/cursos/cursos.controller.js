import { createCursosService } from './cursos.service.js';

const cursosService = createCursosService();

export async function listCatalog(req, res) {
  const data = await cursosService.listCatalog(req.query);
  res.json({ success: true, message: 'Catálogo', data });
}

export async function getDetail(req, res) {
  const course = await cursosService.getDetail(req.params.id);
  res.json({ success: true, message: 'Detalle del curso', data: { course } });
}

export async function listMine(req, res) {
  const courses = await cursosService.listByInstructor(req.auth.userId);
  res.json({ success: true, message: 'Mis cursos', data: { courses } });
}

export async function create(req, res) {
  const course = await cursosService.create(req.auth.userId, req.body);
  res.status(201).json({ success: true, message: 'Curso creado en borrador', data: { course } });
}

export async function update(req, res) {
  const course = await cursosService.update(req.course, req.body);
  res.json({ success: true, message: 'Curso actualizado', data: { course } });
}

export async function remove(req, res) {
  await cursosService.remove(req.course);
  res.status(204).end();
}

export async function changeStatus(req, res) {
  const course = await cursosService.changeStatus(req.course, req.body.status);
  res.json({ success: true, message: 'Estado actualizado', data: { course } });
}
