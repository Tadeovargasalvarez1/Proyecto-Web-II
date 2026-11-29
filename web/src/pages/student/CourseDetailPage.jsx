// RF-05: detalle del curso con su temario (sin el contenido de las lecciones).
import { useParams } from 'react-router-dom';
import DataState from '../../components/common/DataState.jsx';
import EnrollButton from '../../components/common/EnrollButton.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { getCourse } from '../../services/cursos.service.js';
import { LEVELS } from '../../utils/constants.js';

export default function CourseDetailPage() {
  const { id } = useParams();
  const { data: course, loading, error } = useFetch(() => getCourse(id), [id]);

  return (
    <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <DataState loading={loading} error={error}>
        {course && (
          <>
            <p className="text-sm font-medium text-brand-600">{course.category} · {LEVELS[course.level]}</p>
            <h1 className="mt-1 text-3xl font-bold text-slate-900">{course.title}</h1>
            <p className="mt-1 text-slate-500">Por {course.instructor?.name}</p>
            <p className="mt-6 whitespace-pre-line text-slate-700">{course.description}</p>
            <div className="mt-6"><EnrollButton course={course} /></div>

            <h2 className="mt-10 text-xl font-semibold text-slate-900">Temario ({course.lessons.length} lecciones)</h2>
            <ol className="mt-4 divide-y divide-slate-200 rounded-2xl bg-white ring-1 ring-slate-200">
              {course.lessons.map((lesson, index) => (
                <li key={lesson.id} className="flex justify-between px-5 py-3">
                  <span>{index + 1}. {lesson.title}</span>
                  <span className="text-sm text-slate-500">{lesson.type === 'quiz' ? 'Cuestionario' : 'Contenido'}</span>
                </li>
              ))}
            </ol>
          </>
        )}
      </DataState>
    </section>
  );
}
