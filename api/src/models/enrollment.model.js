import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';

export class Enrollment extends Model {}

Enrollment.init({
  id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
  studentId: { type: DataTypes.UUID, allowNull: false },
  courseId: { type: DataTypes.UUID, allowNull: false },
  completed: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
}, { sequelize, modelName: 'Enrollment', tableName: 'enrollments', underscored: true });
