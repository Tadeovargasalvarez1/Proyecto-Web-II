import { Course, Lesson, Question, sequelize } from '../../models/index.js';

// Curso completo para el editor del instructor (incluye contenido y respuestas correctas: solo lo ve el dueño).
export function findCourseForEditor(courseId) {
  return Course.findByPk(courseId, {
    include: [{ model: Lesson, as: 'lessons', include: [{ model: Question, as: 'questions' }] }],
    order: [
      [{ model: Lesson, as: 'lessons' }, 'position', 'ASC'],
      [{ model: Lesson, as: 'lessons' }, { model: Question, as: 'questions' }, 'createdAt', 'ASC'],
    ],
  });
}

export async function nextPosition(courseId) {
  return ((await Lesson.max('position', { where: { courseId } })) || 0) + 1;
}

export function findLessonIds(courseId) {
  return Lesson.findAll({ where: { courseId }, attributes: ['id'] }).then((rows) => rows.map((row) => row.id));
}

export function countLessons(courseId) {
  return Lesson.count({ where: { courseId } });
}

// Lección con su curso, para comprobar el dueño.
export function findLessonWithCourse(id) {
  return Lesson.findByPk(id, { include: [{ model: Course, as: 'course', attributes: ['id', 'instructorId', 'status'] }] });
}

// Pregunta con su lección y curso, para comprobar el dueño.
export function findQuestionWithCourse(id) {
  return Question.findByPk(id, {
    include: [{
      model: Lesson,
      as: 'lesson',
      attributes: ['id', 'type'],
      include: [{ model: Course, as: 'course', attributes: ['id', 'instructorId'] }],
    }],
  });
}

export function createLesson(attributes) {
  return Lesson.create(attributes);
}

export function createQuestion(attributes) {
  return Question.create(attributes);
}

export function update(record, changes) {
  return record.update(changes);
}

export function remove(record) {
  return record.destroy();
}

// Guarda el nuevo orden (1, 2, 3...) de todas las lecciones en una sola transacción.
export function reorder(courseId, lessonIds) {
  return sequelize.transaction(async (transaction) => {
    for (const [index, id] of lessonIds.entries()) {
      await Lesson.update({ position: index + 1 }, { where: { id, courseId }, transaction });
    }
  });
}
