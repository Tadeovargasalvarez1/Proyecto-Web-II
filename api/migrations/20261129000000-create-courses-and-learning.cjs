'use strict';

// Crea cursos, lecciones, preguntas, inscripciones y progreso.
module.exports = {
  async up(queryInterface, Sequelize) {
    const id = { allowNull: false, primaryKey: true, type: Sequelize.UUID, defaultValue: Sequelize.literal('gen_random_uuid()') };
    const timestamps = {
      created_at: { allowNull: false, type: Sequelize.DATE },
      updated_at: { allowNull: false, type: Sequelize.DATE },
    };
    const fk = (table, onDelete) => ({
      allowNull: false, type: Sequelize.UUID, references: { model: table, key: 'id' }, onDelete,
    });

    await queryInterface.createTable('courses', {
      id,
      instructor_id: fk('users', 'RESTRICT'),
      title: { allowNull: false, type: Sequelize.STRING(150) },
      description: { allowNull: false, type: Sequelize.TEXT },
      category: { allowNull: false, type: Sequelize.STRING(60) },
      level: { allowNull: false, type: Sequelize.ENUM('basico', 'intermedio', 'avanzado') },
      status: { allowNull: false, type: Sequelize.ENUM('draft', 'published', 'archived'), defaultValue: 'draft' },
      ...timestamps,
    });
    await queryInterface.addIndex('courses', ['status', 'category']);

    await queryInterface.createTable('lessons', {
      id,
      course_id: fk('courses', 'CASCADE'),
      title: { allowNull: false, type: Sequelize.STRING(150) },
      type: { allowNull: false, type: Sequelize.ENUM('content', 'quiz'), defaultValue: 'content' },
      content: { type: Sequelize.TEXT },
      video_url: { type: Sequelize.STRING(500) },
      position: { allowNull: false, type: Sequelize.INTEGER },
      min_score: { type: Sequelize.INTEGER },
      ...timestamps,
    });
    await queryInterface.addIndex('lessons', ['course_id', 'position']);

    await queryInterface.createTable('questions', {
      id,
      lesson_id: fk('lessons', 'CASCADE'),
      statement: { allowNull: false, type: Sequelize.TEXT },
      options: { allowNull: false, type: Sequelize.JSONB },
      correct_index: { allowNull: false, type: Sequelize.INTEGER },
      ...timestamps,
    });

    await queryInterface.createTable('enrollments', {
      id,
      student_id: fk('users', 'CASCADE'),
      course_id: fk('courses', 'RESTRICT'), // RN-06: un curso con inscritos no se borra
      completed: { allowNull: false, type: Sequelize.BOOLEAN, defaultValue: false },
      ...timestamps,
    });
    // RN-04: una sola inscripción por estudiante y curso.
    await queryInterface.addIndex('enrollments', ['student_id', 'course_id'], { unique: true });

    await queryInterface.createTable('progress', {
      id,
      enrollment_id: fk('enrollments', 'CASCADE'),
      lesson_id: fk('lessons', 'CASCADE'),
      completed: { allowNull: false, type: Sequelize.BOOLEAN, defaultValue: false },
      attempts: { allowNull: false, type: Sequelize.INTEGER, defaultValue: 0 },
      best_score: { type: Sequelize.INTEGER },
      ...timestamps,
    });
    await queryInterface.addIndex('progress', ['enrollment_id', 'lesson_id'], { unique: true });
  },

  async down(queryInterface) {
    for (const table of ['progress', 'enrollments', 'questions', 'lessons', 'courses']) {
      await queryInterface.dropTable(table);
    }
    for (const type of ['enum_lessons_type', 'enum_courses_status', 'enum_courses_level']) {
      await queryInterface.sequelize.query(`DROP TYPE IF EXISTS "${type}";`);
    }
  },
};
