import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';

export class Progress extends Model {}

Progress.init({
  id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
  enrollmentId: { type: DataTypes.UUID, allowNull: false },
  lessonId: { type: DataTypes.UUID, allowNull: false },
  completed: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  attempts: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  bestScore: { type: DataTypes.INTEGER },
}, { sequelize, modelName: 'Progress', tableName: 'progress', underscored: true });
