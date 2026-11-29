// Registro de modelos y sus relaciones (ver docs/database-design.md).
import { sequelize } from '../config/database.js';
import { User } from './user.model.js';
import { Course } from './course.model.js';
import { Lesson } from './lesson.model.js';
import { Question } from './question.model.js';
import { Enrollment } from './enrollment.model.js';
import { Progress } from './progress.model.js';

User.hasMany(Course, { foreignKey: 'instructorId', as: 'courses' });
Course.belongsTo(User, { foreignKey: 'instructorId', as: 'instructor' });

Course.hasMany(Lesson, { foreignKey: 'courseId', as: 'lessons' });
Lesson.belongsTo(Course, { foreignKey: 'courseId', as: 'course' });

Lesson.hasMany(Question, { foreignKey: 'lessonId', as: 'questions' });
Question.belongsTo(Lesson, { foreignKey: 'lessonId', as: 'lesson' });

User.hasMany(Enrollment, { foreignKey: 'studentId', as: 'enrollments' });
Enrollment.belongsTo(User, { foreignKey: 'studentId', as: 'student' });
Course.hasMany(Enrollment, { foreignKey: 'courseId', as: 'enrollments' });
Enrollment.belongsTo(Course, { foreignKey: 'courseId', as: 'course' });

Enrollment.hasMany(Progress, { foreignKey: 'enrollmentId', as: 'progress' });
Progress.belongsTo(Enrollment, { foreignKey: 'enrollmentId', as: 'enrollment' });
Progress.belongsTo(Lesson, { foreignKey: 'lessonId', as: 'lesson' });

export { sequelize, User, Course, Lesson, Question, Enrollment, Progress };
