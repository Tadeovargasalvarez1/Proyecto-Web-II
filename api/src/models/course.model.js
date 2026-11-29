import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';

export class Course extends Model {}

Course.init({
  id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
  title: { type: DataTypes.STRING(150), allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: false },
  category: { type: DataTypes.STRING(60), allowNull: false },
  level: { type: DataTypes.ENUM('basico', 'intermedio', 'avanzado'), allowNull: false },
  status: { type: DataTypes.ENUM('draft', 'published', 'archived'), allowNull: false, defaultValue: 'draft' },
  instructorId: { type: DataTypes.UUID, allowNull: false },
}, { sequelize, modelName: 'Course', tableName: 'courses', underscored: true });
