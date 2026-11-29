import { Enrollment } from '../../models/index.js';

export function findEnrollment(studentId, courseId) {
  return Enrollment.findOne({ where: { studentId, courseId } });
}

export function createEnrollment(studentId, courseId) {
  return Enrollment.create({ studentId, courseId });
}
