import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../config/database.js';

export class Question extends Model {}

Question.init({
  id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
  lessonId: { type: DataTypes.UUID, allowNull: false },
  statement: { type: DataTypes.TEXT, allowNull: false },
  options: { type: DataTypes.JSONB, allowNull: false }, // lista de textos
  correctIndex: { type: DataTypes.INTEGER, allowNull: false }, // nunca se envía al cliente (RN-02)
}, { sequelize, modelName: 'Question', tableName: 'questions', underscored: true });
