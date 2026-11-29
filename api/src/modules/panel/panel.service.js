// RF-16: resumen de un curso para su instructor.
import * as defaultRepository from './panel.repository.js';

const average = (values) => (values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : null);

// Cálculo puro (sin base de datos) para poder probarlo.
// lessons: ordenadas por posición · enrollmentIds: inscritos · progressRows: { enrollmentId, lessonId, completed, attempts, bestScore }
export function computeSummary(lessons, enrollmentIds, progressRows) {
  const completedBy = new Map(enrollmentIds.map((id) => [id, new Set()]));
  for (const row of progressRows) {
    if (row.completed) completedBy.get(row.enrollmentId)?.add(row.lessonId);
  }

  const total = lessons.length;
  const done = (enrollmentId) => completedBy.get(enrollmentId).size;
  // Primera lección sin completar de cada estudiante: ahí está detenido.
  const stoppedAt = (enrollmentId) => lessons.find((lesson) => !completedBy.get(enrollmentId).has(lesson.id))?.id;

  const quizIds = new Set(lessons.filter((lesson) => lesson.type === 'quiz').map((lesson) => lesson.id));
  const quizScores = progressRows.filter((row) => quizIds.has(row.lessonId) && row.attempts > 0).map((row) => row.bestScore);

  const lessonStats = lessons.map((lesson, index) => ({
    id: lesson.id,
    title: lesson.title,
    type: lesson.type,
    position: lesson.position,
    // Llegaron a la lección: todos a la primera; a las demás, quienes completaron la anterior.
    reached: index === 0
      ? enrollmentIds.length
      : enrollmentIds.filter((id) => completedBy.get(id).has(lessons[index - 1].id)).length,
    stopped: enrollmentIds.filter((id) => stoppedAt(id) === lesson.id).length,
  }));

  const mostStopped = lessonStats.reduce((max, lesson) => (lesson.stopped > (max?.stopped ?? 0) ? lesson : max), null);

  return {
    enrolled: enrollmentIds.length,
    avgProgress: total ? average(enrollmentIds.map((id) => (done(id) / total) * 100)) ?? 0 : 0,
    avgScore: average(quizScores),
    completedCourse: total ? enrollmentIds.filter((id) => done(id) === total).length : 0,
    lessons: lessonStats,
    mostStopped,
  };
}

export function createPanelService({ panelRepository = defaultRepository } = {}) {
  async function getSummary(course) {
    const [lessons, enrollmentIds, progressRows] = await Promise.all([
      panelRepository.findLessons(course.id),
      panelRepository.findEnrollmentIds(course.id),
      panelRepository.findProgressRows(course.id),
    ]);
    return { course: { id: course.id, title: course.title, status: course.status }, ...computeSummary(lessons, enrollmentIds, progressRows) };
  }

  return { getSummary };
}
