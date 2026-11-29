// Mis cursos del instructor: estado, publicar/archivar (RF-07) y eliminar.
import { Link } from 'react-router-dom';
import Button from '../../components/ui/Button.jsx';
import DataState from '../../components/common/DataState.jsx';
import { useAction } from '../../hooks/useAction.js';
import { useFetch } from '../../hooks/useFetch.js';
import { changeCourseStatus, deleteCourse, getMyCourses } from '../../services/cursos.service.js';
import { STATUS } from '../../utils/constants.js';

export default function MyCoursesPage() {
  const { data: courses, loading, error, reload } = useFetch(getMyCourses, []);
  const { run: runAction, error: actionError } = useAction();

  // Ejecuta una acción sobre un curso y recarga la lista; si falla, actionError muestra el mensaje de la API.
  const run = (action) => runAction(async () => {
    await action();
    await reload();
  });

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold text-slate-900">Mis cursos</h1>
        <Button to="/instructor/cursos/nuevo">Nuevo curso</Button>
      </div>

      {actionError && <p role="alert" className="mt-6 rounded-lg bg-rose-50 p-3 text-rose-700">{actionError}</p>}

      <div className="mt-8">
        <DataState loading={loading} error={error} empty={courses?.length === 0} emptyText="Todavía no has creado cursos">
          <ul className="space-y-3">
            {courses?.map((course) => (
              <li key={course.id} className="flex flex-col gap-3 rounded-2xl bg-white p-5 ring-1 ring-slate-200 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <Link to={`/instructor/cursos/${course.id}`} className="font-semibold text-slate-900 hover:text-brand-600">{course.title}</Link>
                  <p className="text-sm text-slate-500">{course.category} · {STATUS[course.status]}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" to={`/instructor/cursos/${course.id}`}>Editar</Button>
                  <Button variant="secondary" to={`/instructor/cursos/${course.id}/panel`}>Panel</Button>
                  {course.status !== 'published' && (
                    <Button variant="secondary" onClick={() => run(() => changeCourseStatus(course.id, 'published'))}>Publicar</Button>
                  )}
                  {course.status === 'published' && (
                    <Button variant="secondary" onClick={() => run(() => changeCourseStatus(course.id, 'archived'))}>Archivar</Button>
                  )}
                  <Button variant="secondary" onClick={() => window.confirm('¿Eliminar este curso?') && run(() => deleteCourse(course.id))}>Eliminar</Button>
                </div>
              </li>
            ))}
          </ul>
        </DataState>
      </div>
    </section>
  );
}
