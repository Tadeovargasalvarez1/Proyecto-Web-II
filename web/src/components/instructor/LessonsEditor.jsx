// Lecciones de un curso (RF-08, RF-09): agregar, editar, eliminar y cambiar el orden con ↑ ↓.
import { useState } from 'react';
import Button from '../ui/Button.jsx';
import LessonForm from './LessonForm.jsx';
import QuestionsEditor from './QuestionsEditor.jsx';
import { useAction } from '../../hooks/useAction.js';
import { addLesson, deleteLesson, reorderLessons, updateLesson } from '../../services/editor.service.js';

export default function LessonsEditor({ course, onChange }) {
  const [openId, setOpenId] = useState(null); // lección desplegada, o 'new' para el formulario de alta
  const { run, busy, error } = useAction();
  const lessons = course.lessons;

  // Mueve la lección `index` una posición (direction = -1 sube, +1 baja).
  const move = (index, direction) => {
    const ids = lessons.map((lesson) => lesson.id);
    [ids[index], ids[index + direction]] = [ids[index + direction], ids[index]];
    run(async () => {
      await reorderLessons(course.id, ids);
      await onChange();
    });
  };

  const saveAndClose = async (action) => {
    await action();
    setOpenId(null);
    await onChange();
  };

  return (
    <section className="mt-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-slate-900">Lecciones ({lessons.length})</h2>
        {openId !== 'new' && <Button variant="secondary" onClick={() => setOpenId('new')}>+ Agregar lección</Button>}
      </div>
      {error && <p role="alert" className="mt-3 rounded-lg bg-rose-50 p-3 text-rose-700">{error}</p>}

      {openId === 'new' && (
        <div className="mt-4">
          <LessonForm onSubmit={(form) => saveAndClose(() => addLesson(course.id, form))} onCancel={() => setOpenId(null)} />
        </div>
      )}

      {lessons.length === 0 && openId !== 'new' && (
        <p className="mt-4 rounded-lg bg-white p-6 text-center text-slate-500 ring-1 ring-slate-200">Este curso todavía no tiene lecciones.</p>
      )}

      <ol className="mt-4 space-y-3">
        {lessons.map((lesson, index) => (
          <li key={lesson.id} className="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-medium text-slate-900">
                {index + 1}. {lesson.title}
                <span className="ml-2 text-sm font-normal text-slate-500">{lesson.type === 'quiz' ? `Cuestionario · ${lesson.questions.length} ${lesson.questions.length === 1 ? 'pregunta' : 'preguntas'}` : 'Contenido'}</span>
              </p>
              <div className="flex items-center gap-2 text-sm">
                <button type="button" aria-label={`Subir ${lesson.title}`} disabled={busy || index === 0} onClick={() => move(index, -1)}
                  className="rounded px-2 py-1 ring-1 ring-slate-200 disabled:opacity-30">↑</button>
                <button type="button" aria-label={`Bajar ${lesson.title}`} disabled={busy || index === lessons.length - 1} onClick={() => move(index, 1)}
                  className="rounded px-2 py-1 ring-1 ring-slate-200 disabled:opacity-30">↓</button>
                <button type="button" className="text-brand-600 hover:underline" onClick={() => setOpenId(openId === lesson.id ? null : lesson.id)}>
                  {openId === lesson.id ? 'Cerrar' : 'Editar'}
                </button>
                <button type="button" className="text-rose-600 hover:underline"
                  onClick={() => window.confirm(`¿Eliminar "${lesson.title}"?`) && run(() => saveAndClose(() => deleteLesson(lesson.id)))}>
                  Eliminar
                </button>
              </div>
            </div>

            {openId === lesson.id && (
              <div className="mt-4 space-y-6">
                <LessonForm lesson={lesson} onSubmit={(form) => saveAndClose(() => updateLesson(lesson.id, form))} onCancel={() => setOpenId(null)} />
                {lesson.type === 'quiz' && <QuestionsEditor lesson={lesson} onChange={onChange} />}
              </div>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
