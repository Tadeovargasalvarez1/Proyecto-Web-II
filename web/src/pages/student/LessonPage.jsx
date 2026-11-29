// RF-10: vista de lección. Muestra el contenido si está desbloqueada; si no, la API responde 403 y se muestra el aviso.
// RF-12: marcar como completada una lección de contenido. RF-15: rendir el cuestionario.
import { useParams } from 'react-router-dom';
import Button from '../../components/ui/Button.jsx';
import DataState from '../../components/common/DataState.jsx';
import LessonSyllabus from '../../components/common/LessonSyllabus.jsx';
import QuizForm from '../../components/student/QuizForm.jsx';
import { useAction } from '../../hooks/useAction.js';
import { useFetch } from '../../hooks/useFetch.js';
import { getCourseProgress } from '../../services/inscripciones.service.js';
import { completeLesson, getLesson } from '../../services/lecciones.service.js';

export default function LessonPage() {
  const { courseId, lessonId } = useParams();
  const progress = useFetch(() => getCourseProgress(courseId), [courseId]);
  const lesson = useFetch(() => getLesson(lessonId), [lessonId]);
  const { run, busy, error: actionError } = useAction();

  const lessons = progress.data?.lessons || [];
  const index = lessons.findIndex((item) => item.id === lessonId);
  const previous = lessons[index - 1];
  const next = lessons[index + 1];
  const linkTo = (item) => `/cursos/${courseId}/lecciones/${item.id}`;

  // Después de completar o rendir, se recargan el temario y la lección (puede desbloquearse la siguiente).
  const refresh = () => Promise.all([progress.reload(), lesson.reload()]);
  const handleComplete = () => run(async () => {
    await completeLesson(lessonId);
    await refresh();
  });

  return (
    <section className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[18rem_1fr]">
      <DataState loading={progress.loading} error={progress.error}>
        {progress.data && <LessonSyllabus courseId={courseId} progress={progress.data} currentId={lessonId} />}
      </DataState>

      <article className="rounded-2xl bg-white p-6 ring-1 ring-slate-200">
        <DataState loading={lesson.loading} error={lesson.error}>
          {lesson.data && (
            <>
              <h1 className="text-2xl font-bold text-slate-900">{index + 1}. {lesson.data.title}</h1>

              {lesson.data.videoUrl && (
                <a href={lesson.data.videoUrl} target="_blank" rel="noreferrer" className="mt-4 inline-block font-semibold text-brand-600 hover:underline">
                  Ver video de la lección ↗
                </a>
              )}

              {lesson.data.content && <p className="mt-4 whitespace-pre-line leading-relaxed text-slate-700">{lesson.data.content}</p>}

              {lesson.data.type === 'quiz' && (
                <QuizForm
                  key={lesson.data.id}
                  lesson={lesson.data}
                  nextLessonUrl={next && linkTo(next)}
                  onAttempt={refresh}
                />
              )}

              {actionError && <p role="alert" className="mt-4 text-sm text-rose-600">{actionError}</p>}

              <div className="mt-8 flex flex-wrap justify-between gap-3">
                {previous ? <Button variant="secondary" to={linkTo(previous)}>‹ Anterior</Button> : <span />}
                <div className="flex flex-wrap gap-3">
                  {lesson.data.type === 'content' && !lesson.data.completed && (
                    <Button onClick={handleComplete} disabled={busy}>{busy ? 'Guardando…' : 'Marcar como completada'}</Button>
                  )}
                  {next && !next.locked && <Button variant="secondary" to={linkTo(next)}>Siguiente ›</Button>}
                </div>
              </div>
            </>
          )}
        </DataState>
      </article>
    </section>
  );
}
