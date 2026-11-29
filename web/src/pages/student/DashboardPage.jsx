// RF-13: "Mis cursos" del estudiante con el porcentaje de avance de cada uno.
import Button from '../../components/ui/Button.jsx';
import DataState from '../../components/common/DataState.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useFetch } from '../../hooks/useFetch.js';
import { getMyEnrollments } from '../../services/inscripciones.service.js';
import { LEVELS } from '../../utils/constants.js';

function EnrolledCourseCard({ item }) {
  const { course, total, completed, percent } = item;
  return (
    <article className="flex flex-col rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <p className="text-xs font-medium uppercase tracking-wide text-brand-600">{course.category}</p>
      <h2 className="mt-1 text-lg font-semibold text-slate-900">{course.title}</h2>
      <p className="mt-1 text-sm text-slate-500">{course.instructor?.name} · {LEVELS[course.level]}</p>

      <div className="mt-4 h-2 rounded-full bg-slate-100" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-2 rounded-full bg-brand-600" style={{ width: `${percent}%` }} />
      </div>
      <p className="mt-2 flex-1 text-sm text-slate-600">{percent} % · {completed} de {total} lecciones</p>

      <Button to={`/cursos/${course.id}`} variant={percent === 100 ? 'secondary' : 'primary'} className="mt-4">
        {percent === 100 ? 'Repasar' : percent === 0 ? 'Empezar' : 'Continuar'}
      </Button>
    </article>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { data: courses, loading, error } = useFetch(getMyEnrollments, []);

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Hola, {user.name}</h1>
          <p className="mt-2 text-slate-600">Estos son tus cursos y tu avance.</p>
        </div>
        <Button variant="secondary" to="/cursos">Explorar cursos</Button>
      </div>

      <div className="mt-8">
        <DataState loading={loading} error={error} empty={courses?.length === 0} emptyText="Todavía no te inscribiste en ningún curso.">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {courses?.map((item) => <EnrolledCourseCard key={item.course.id} item={item} />)}
          </div>
        </DataState>
      </div>
    </section>
  );
}
