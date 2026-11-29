import Button from '../ui/Button.jsx';
import { LEVELS } from '../../utils/constants.js';

export default function CourseCard({ course }) {
  return (
    <article className="flex flex-col rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <p className="text-xs font-medium uppercase tracking-wide text-brand-600">{course.category}</p>
      <h2 className="mt-1 text-lg font-semibold text-slate-900">{course.title}</h2>
      <p className="mt-1 text-sm text-slate-500">{course.instructor?.name} · {LEVELS[course.level]}</p>
      <p className="mt-3 line-clamp-3 flex-1 text-sm text-slate-600">{course.description}</p>
      <Button to={`/cursos/${course.id}`} variant="secondary" className="mt-4">Ver curso</Button>
    </article>
  );
}
