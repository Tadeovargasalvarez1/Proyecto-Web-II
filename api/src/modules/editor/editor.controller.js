import { createEditorService } from './editor.service.js';

const editorService = createEditorService();

export async function getCourse(req, res) {
  const course = await editorService.getCourse(req.course);
  res.json({ success: true, message: 'Curso', data: { course } });
}

export async function addLesson(req, res) {
  const lesson = await editorService.addLesson(req.course, req.body);
  res.status(201).json({ success: true, message: 'Lección creada', data: { lesson } });
}

export async function updateLesson(req, res) {
  const lesson = await editorService.updateLesson(req.lesson, req.body);
  res.json({ success: true, message: 'Lección actualizada', data: { lesson } });
}

export async function removeLesson(req, res) {
  await editorService.removeLesson(req.lesson);
  res.status(204).end();
}

export async function reorderLessons(req, res) {
  await editorService.reorderLessons(req.course, req.body.lessonIds);
  res.status(204).end();
}

export async function addQuestion(req, res) {
  const question = await editorService.addQuestion(req.lesson, req.body);
  res.status(201).json({ success: true, message: 'Pregunta creada', data: { question } });
}

export async function updateQuestion(req, res) {
  const question = await editorService.updateQuestion(req.question, req.body);
  res.json({ success: true, message: 'Pregunta actualizada', data: { question } });
}

export async function removeQuestion(req, res) {
  await editorService.removeQuestion(req.question);
  res.status(204).end();
}
