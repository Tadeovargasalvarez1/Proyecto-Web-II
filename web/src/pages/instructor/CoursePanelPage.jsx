// RF-16: panel del curso. Inscritos, progreso promedio, nota promedio, cuántos lo completaron
// y cuántos estudiantes llegaron a cada lección (para ver dónde se detienen).
import { useParams } from 'react-router-dom';
import Button from '../../components/ui/Button.jsx';
import DataState from '../../components/common/DataState.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { getCourseSummary } from '../../services/editor.service.js';

function StatCard({ label, value }) {
  return (
    <div className="rounded-2xl bg-white p-5 ring-1 ring-slate-200">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-3xl font-bold text-slate-900">{value}</p>
    </div>
  );
}

export default function CoursePanelPage() {
  const { id } = useParams();
  const { data: summary, loading, error } = useFetch(() => getCourseSummary(id), [id]);

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <DataState loading={loading} error={error}>
        {summary && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-3xl font-bold text-slate-900">{summary.course.title} · Resumen</h1>
              <Button variant="secondary" to={`/instructor/cursos/${id}`}>Editar curso</Button>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
              <StatCard label="Inscritos" value={summary.enrolled} />
              <StatCard label="Progreso promedio" value={`${summary.avgProgress} %`} />
              <StatCard label="Nota promedio" value={summary.avgScore ?? '—'} />
              <StatCard label="Completaron" value={summary.completedCourse} />
            </div>

            <h2 className="mt-10 text-xl font-semibold text-slate-900">Estudiantes que llegaron a cada lección</h2>
            <DataState empty={summary.enrolled === 0 || summary.lessons.length === 0} emptyText="Todavía no hay estudiantes inscritos o el curso no tiene lecciones.">
              <ol className="mt-4 space-y-3 rounded-2xl bg-white p-5 ring-1 ring-slate-200">
                {summary.lessons.map((lesson, index) => {
                  const isMostStopped = lesson.id === summary.mostStopped?.id;
                  const width = `${(lesson.reached / summary.enrolled) * 100}%`;
                  return (
                    <li key={lesson.id} className="grid grid-cols-[minmax(0,10rem)_1fr_2.5rem] items-center gap-3 text-sm">
                      <span className={`truncate ${isMostStopped ? 'font-semibold text-brand-700' : 'text-slate-700'}`}>{index + 1}. {lesson.title}</span>
                      <span className="h-3 rounded-full bg-slate-100">
                        <span className={`block h-3 rounded-full ${isMostStopped ? 'bg-brand-600' : 'bg-slate-400'}`} style={{ width }} />
                      </span>
                      <span className="text-right text-slate-600">{lesson.reached}</span>
                    </li>
                  );
                })}
              </ol>
              {summary.mostStopped && (
                <p className="mt-3 text-sm text-slate-600">
                  Donde más se detienen: <strong>{summary.mostStopped.title}</strong> ({summary.mostStopped.stopped === 1 ? '1 estudiante no la ha completado' : `${summary.mostStopped.stopped} estudiantes no la han completado`}).
                </p>
              )}
            </DataState>
          </>
        )}
      </DataState>
    </section>
  );
}
