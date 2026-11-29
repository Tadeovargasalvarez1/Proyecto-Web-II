// RF-10: vista de lección. Muestra el contenido si está desbloqueada; si no, la API responde 403 y se muestra el aviso.
// RF-12: botón para marcar como completada una lección de contenido.
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import Button from '../../components/ui/Button.jsx';
import DataState from '../../components/common/DataState.jsx';
import LessonSyllabus from '../../components/common/LessonSyllabus.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { getCourseProgress } from '../../services/inscripciones.service.js';
import { completeLesson, getLesson } from '../../services/lecciones.service.js';
import { getErrorMessage } from '../../services/api.js';

export default function LessonPage() {
  const { courseId, lessonId } = useParams();
  const progress = useFetch(() => getCourseProgress(courseId), [courseId]);
  const lesson = useFetch(() => getLesson(lessonId), [lessonId]);
  const [completing, setCompleting] = useState(false);
  const [actionError, setActionError] = useState('');

  const lessons = progress.data?.lessons || [];
  const index = lessons.findIndex((item) => item.id === lessonId);
  const previous = lessons[index - 1];
  const next = lessons[index + 1];

  const handleComplete = async () => {
    setCompleting(true);
    setActionError('');
    try {
      await completeLesson(lessonId);
      await Promise.all([progress.reload(), lesson.reload()]);
    } catch (error) {
      setActionError(getErrorMessage(error));
    } finally {
      setCompleting(false);
    }
  };

  const linkTo = (item) => `/cursos/${courseId}/lecciones/${item.id}`;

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

              {lesson.data.type === 'content' ? (
                <p className="mt-4 whitespace-pre-line leading-relaxed text-slate-700">{lesson.data.content}</p>
              ) : (
                <div className="mt-4 rounded-lg bg-slate-50 p-4 text-slate-700">
                  <p>Cuestionario de {lesson.data.questions.length} {lesson.data.questions.length === 1 ? 'pregunta' : 'preguntas'} · nota mínima {lesson.data.minScore}.</p>
                  <p className="mt-1 text-sm text-slate-500">
                    Intentos usados: {lesson.data.attempts} de 3
                    {lesson.data.bestScore !== null && ` · mejor nota: ${lesson.data.bestScore}`}
                  </p>
                </div>
              )}

              {actionError && <p role="alert" className="mt-4 text-sm text-rose-600">{actionError}</p>}

              <div className="mt-8 flex flex-wrap justify-between gap-3">
                {previous ? <Button variant="secondary" to={linkTo(previous)}>‹ Anterior</Button> : <span />}
                <div className="flex flex-wrap gap-3">
                  {lesson.data.type === 'content' && !lesson.data.completed && (
                    <Button onClick={handleComplete} disabled={completing}>
                      {completing ? 'Guardando…' : 'Marcar como completada'}
                    </Button>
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
