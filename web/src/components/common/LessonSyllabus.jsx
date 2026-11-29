// Temario con el avance del curso: Hecha / Actual / Bloqueada. Las bloqueadas no son enlaces.
import { Link } from 'react-router-dom';

function stateLabel(lesson, isCurrent) {
  if (lesson.locked) return 'Bloqueada';
  if (isCurrent) return 'Actual';
  if (lesson.completed) return 'Hecha';
  return 'Disponible';
}

export default function LessonSyllabus({ courseId, progress, currentId }) {
  return (
    <aside className="rounded-2xl bg-white p-5 ring-1 ring-slate-200">
      <p className="text-sm text-slate-600">{progress.completed} de {progress.total} lecciones · {progress.percent} %</p>
      <div className="mt-2 h-2 rounded-full bg-slate-100" role="progressbar" aria-valuenow={progress.percent} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-2 rounded-full bg-brand-600" style={{ width: `${progress.percent}%` }} />
      </div>

      <ol className="mt-4 space-y-1">
        {progress.lessons.map((lesson, index) => {
          const isCurrent = lesson.id === currentId;
          const label = `${index + 1}. ${lesson.title}`;
          const rowClass = `flex justify-between gap-2 rounded-lg px-3 py-2 text-sm ${isCurrent ? 'bg-brand-50 font-semibold text-brand-700 ring-1 ring-brand-100' : ''}`;
          return (
            <li key={lesson.id}>
              {lesson.locked ? (
                <span className={`${rowClass} text-slate-400`}>{label}<span>{stateLabel(lesson, isCurrent)}</span></span>
              ) : (
                <Link to={`/cursos/${courseId}/lecciones/${lesson.id}`} className={`${rowClass} hover:bg-slate-50`}>
                  {label}<span className="font-normal text-slate-500">{stateLabel(lesson, isCurrent)}</span>
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </aside>
  );
}
