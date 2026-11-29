'use strict';

// Datos de demostración (RT-B08): 2 instructores, 3 estudiantes y 3 cursos publicados
// de 5 lecciones, cada uno con un cuestionario. Contraseña de prueba para todos: MiniAula123
// Si los usuarios ya existen, no hace nada (se puede correr varias veces).
const bcrypt = require('bcrypt');
const { randomUUID } = require('crypto');

const PASSWORD = 'MiniAula123'; // solo para la demo, no es una contraseña real

const INSTRUCTORS = [
  { name: 'Ana Instructora', email: 'ana@miniaula.test' },
  { name: 'Bruno Instructor', email: 'bruno@miniaula.test' },
];
const STUDENTS = [
  { name: 'Carla Estudiante', email: 'carla@miniaula.test' },
  { name: 'Diego Estudiante', email: 'diego@miniaula.test' },
  { name: 'Elena Estudiante', email: 'elena@miniaula.test' },
];

// Cada curso: 4 lecciones de contenido y 1 cuestionario al final.
const COURSES = [
  {
    instructor: 0, title: 'JavaScript desde cero', category: 'Programación', level: 'basico',
    description: 'Variables, funciones, arreglos y objetos para empezar a programar en la web.',
    lessons: ['Qué es JavaScript', 'Variables y tipos', 'Funciones', 'Arreglos y objetos'],
    quiz: [
      ['¿Qué palabra declara una constante?', ['var', 'let', 'const'], 2],
      ['¿Qué devuelve typeof 42?', ['"number"', '"string"', '"boolean"'], 0],
      ['¿Cómo se agrega un elemento al final de un arreglo?', ['push', 'pop', 'shift'], 0],
    ],
  },
  {
    instructor: 0, title: 'Diseño de interfaces', category: 'Diseño', level: 'intermedio',
    description: 'Principios de color, tipografía y jerarquía visual para interfaces claras.',
    lessons: ['Jerarquía visual', 'Color', 'Tipografía', 'Espaciado'],
    quiz: [
      ['¿Qué ayuda más a la legibilidad?', ['Buen contraste', 'Muchos colores', 'Texto pequeño'], 0],
      ['¿Cuántas familias tipográficas conviene usar?', ['Una o dos', 'Cinco', 'Diez'], 0],
    ],
  },
  {
    instructor: 1, title: 'Inglés para principiantes', category: 'Idiomas', level: 'basico',
    description: 'Saludos, presentaciones y vocabulario básico para el día a día.',
    lessons: ['Saludos', 'Presentarse', 'Números', 'Días y meses'],
    quiz: [
      ['¿Cómo se dice "hola"?', ['Hello', 'Goodbye', 'Thanks'], 0],
      ['¿Qué número es "seven"?', ['6', '7', '8'], 1],
      ['¿Qué día es "Monday"?', ['Lunes', 'Martes', 'Domingo'], 0],
    ],
  },
];

module.exports = {
  async up(queryInterface) {
    const [existing] = await queryInterface.sequelize.query("SELECT 1 FROM users WHERE email = 'ana@miniaula.test'");
    if (existing.length) return;

    const now = new Date();
    const stamp = { created_at: now, updated_at: now };
    const passwordHash = await bcrypt.hash(PASSWORD, 12);
    const user = (data, role) => ({ id: randomUUID(), ...data, password_hash: passwordHash, role, ...stamp });

    const instructors = INSTRUCTORS.map((data) => user(data, 'instructor'));
    const students = STUDENTS.map((data) => user(data, 'student'));
    await queryInterface.bulkInsert('users', [...instructors, ...students]);

    const courses = [];
    const lessons = [];
    const questions = [];
    for (const data of COURSES) {
      const course = {
        id: randomUUID(), instructor_id: instructors[data.instructor].id, title: data.title,
        description: data.description, category: data.category, level: data.level, status: 'published', ...stamp,
      };
      courses.push(course);

      data.lessons.forEach((title, index) => lessons.push({
        id: randomUUID(), course_id: course.id, title, type: 'content', position: index + 1,
        content: `Contenido de la lección "${title}" del curso ${data.title}.`, ...stamp,
      }));

      const quiz = { id: randomUUID(), course_id: course.id, title: 'Cuestionario final', type: 'quiz', position: 5, min_score: 70, ...stamp };
      lessons.push(quiz);
      data.quiz.forEach(([statement, options, correctIndex]) => questions.push({
        id: randomUUID(), lesson_id: quiz.id, statement, options: JSON.stringify(options), correct_index: correctIndex, ...stamp,
      }));
    }
    await queryInterface.bulkInsert('courses', courses);
    await queryInterface.bulkInsert('lessons', lessons);
    await queryInterface.bulkInsert('questions', questions);

    // Carla ya avanzó 2 lecciones del primer curso y está inscrita en el segundo, para ver progreso en la demo.
    const carla = students[0].id;
    const enrollments = [
      { id: randomUUID(), student_id: carla, course_id: courses[0].id, ...stamp },
      { id: randomUUID(), student_id: carla, course_id: courses[1].id, ...stamp },
    ];
    await queryInterface.bulkInsert('enrollments', enrollments);
    const firstCourseLessons = lessons.filter((lesson) => lesson.course_id === courses[0].id);
    await queryInterface.bulkInsert('progress', firstCourseLessons.slice(0, 2).map((lesson) => ({
      id: randomUUID(), enrollment_id: enrollments[0].id, lesson_id: lesson.id, completed: true, attempts: 0, ...stamp,
    })));
  },

  // Borra solo lo del seed: al borrar los usuarios caen sus inscripciones; los cursos se borran antes.
  async down(queryInterface) {
    const emails = [...INSTRUCTORS, ...STUDENTS].map((u) => `'${u.email}'`).join(',');
    const seedUsers = `SELECT id FROM users WHERE email IN (${emails})`;
    const instructors = `SELECT id FROM users WHERE email IN (${emails}) AND role = 'instructor'`;
    const seedCourses = `SELECT id FROM courses WHERE instructor_id IN (${instructors})`;
    await queryInterface.sequelize.query(`DELETE FROM enrollments WHERE student_id IN (${seedUsers}) OR course_id IN (${seedCourses})`);
    await queryInterface.sequelize.query(`DELETE FROM courses WHERE instructor_id IN (${instructors})`);
    await queryInterface.sequelize.query(`DELETE FROM users WHERE email IN (${emails})`);
  },
};
