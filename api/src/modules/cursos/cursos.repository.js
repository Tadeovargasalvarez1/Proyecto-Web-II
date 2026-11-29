import { Op } from 'sequelize';
import { Course, Enrollment, Lesson, User } from '../../models/index.js';

const instructorInclude = { model: User, as: 'instructor', attributes: ['id', 'name'] };

export function findPublished({ q, categoria, page, limit }) {
  const where = { status: 'published' };
  if (q) where.title = { [Op.iLike]: `%${q}%` };
  if (categoria) where.category = categoria;

  return Course.findAndCountAll({
    where,
    include: [instructorInclude],
    order: [['createdAt', 'DESC']],
    limit,
    offset: (page - 1) * limit,
  });
}

// Detalle con temario: solo título, tipo y orden de cada lección, nunca su contenido (RF-05).
export function findWithSyllabus(id) {
  return Course.findByPk(id, {
    include: [
      instructorInclude,
      { model: Lesson, as: 'lessons', attributes: ['id', 'title', 'type', 'position'] },
    ],
    order: [[{ model: Lesson, as: 'lessons' }, 'position', 'ASC']],
  });
}

export function findById(id) {
  return Course.findByPk(id);
}

export function findByInstructor(instructorId) {
  return Course.findAll({ where: { instructorId }, order: [['createdAt', 'DESC']] });
}

export function create(attributes) {
  return Course.create(attributes);
}

export function update(course, changes) {
  return course.update(changes);
}

export function remove(course) {
  return course.destroy();
}

export function countLessons(courseId) {
  return Lesson.count({ where: { courseId } });
}

export function countEnrollments(courseId) {
  return Enrollment.count({ where: { courseId } });
}
