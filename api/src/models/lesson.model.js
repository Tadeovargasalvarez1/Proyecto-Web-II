import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';

export class Lesson extends Model {}

Lesson.init({
  id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
  courseId: { type: DataTypes.UUID, allowNull: false },
  title: { type: DataTypes.STRING(150), allowNull: false },
  type: { type: DataTypes.ENUM('content', 'quiz'), allowNull: false, defaultValue: 'content' },
  content: { type: DataTypes.TEXT },
  videoUrl: { type: DataTypes.STRING(500) },
  position: { type: DataTypes.INTEGER, allowNull: false },
  minScore: { type: DataTypes.INTEGER }, // solo cuestionarios, 0-100
}, { sequelize, modelName: 'Lesson', tableName: 'lessons', underscored: true });
