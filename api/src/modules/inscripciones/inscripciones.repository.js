import { Course, Enrollment, User } from '../../models/index.js';

export function findEnrollment(studentId, courseId) {
  return Enrollment.findOne({ where: { studentId, courseId } });
}

export function createEnrollment(studentId, courseId) {
  return Enrollment.create({ studentId, courseId });
}

// Inscripciones del estudiante con los datos del curso, la más reciente primero.
export function findStudentEnrollments(studentId) {
  return Enrollment.findAll({
    where: { studentId },
    include: [{
      model: Course,
      as: 'course',
      attributes: ['id', 'title', 'category', 'level', 'status'],
      include: [{ model: User, as: 'instructor', attributes: ['id', 'name'] }],
    }],
    order: [['createdAt', 'DESC']],
  });
}
