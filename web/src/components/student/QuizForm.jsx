// RF-15: rendir un cuestionario y ver la nota, si aprobó, la mejor nota y los intentos que quedan.
// La nota la calcula el servidor; aquí nunca se conoce la respuesta correcta (RN-02).
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import Button from '../ui/Button.jsx';
import { useAction } from '../../hooks/useAction.js';
import { submitAttempt } from '../../services/lecciones.service.js';

export default function QuizForm({ lesson, nextLessonUrl, onAttempt }) {
  const [result, setResult] = useState(null);
  const { run, busy, error } = useAction();
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const attemptsLeft = result?.attemptsLeft ?? lesson.attemptsLeft;
  const bestScore = result?.bestScore ?? lesson.bestScore;
  const passed = lesson.completed || result?.passed;

  const onSubmit = (form) => run(async () => {
    const answers = lesson.questions.map((question) => Number(form[question.id]));
    setResult(await submitAttempt(lesson.id, answers));
    reset();
    await onAttempt();
  });

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_16rem]">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <p className="text-sm text-slate-500">
          {lesson.questions.length} {lesson.questions.length === 1 ? 'pregunta' : 'preguntas'} · nota mínima {lesson.minScore} · intento {Math.min(lesson.attempts + 1, 3)} de 3
        </p>

        {lesson.questions.map((question, index) => (
          <fieldset key={question.id} className="rounded-xl p-4 ring-1 ring-slate-200">
            <legend className="px-1 font-medium text-slate-900">{index + 1}. {question.statement}</legend>
            <div className="mt-2 space-y-2">
              {question.options.map((option, optionIndex) => (
                <label key={option} className="flex items-center gap-2 text-slate-700">
                  <input type="radio" value={optionIndex} disabled={attemptsLeft === 0}
                    {...register(question.id, { required: 'Elige una respuesta' })} />
                  {option}
                </label>
              ))}
            </div>
            {errors[question.id] && <p className="mt-1 text-sm text-rose-600">{errors[question.id].message}</p>}
          </fieldset>
        ))}

        {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}
        {attemptsLeft > 0 && (
          <Button type="submit" disabled={busy}>{busy ? 'Calificando…' : 'Enviar respuestas'}</Button>
        )}
      </form>

      <aside className="h-fit rounded-2xl bg-slate-50 p-5 text-center ring-1 ring-slate-200" aria-live="polite">
        <h2 className="font-semibold text-slate-900">Resultado</h2>
        {result ? (
          <>
            <p className="mt-3 text-4xl font-bold text-slate-900">{result.score} / 100</p>
            <p className={`mt-2 inline-block rounded-full px-3 py-1 text-sm font-semibold ${result.passed ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
              {result.passed ? 'Aprobado' : 'No aprobado'}
            </p>
          </>
        ) : (
          <p className="mt-3 text-sm text-slate-500">{lesson.attempts ? 'Puedes volver a intentarlo.' : 'Responde y envía para ver tu nota.'}</p>
        )}

        {bestScore !== null && <p className="mt-3 text-sm text-slate-600">Mejor nota: {bestScore}</p>}
        <p className="text-sm text-slate-600">
          {attemptsLeft === 0 ? 'No te quedan intentos' : `Te ${attemptsLeft === 1 ? 'queda 1 intento' : `quedan ${attemptsLeft} intentos`}`}
        </p>
        {passed && nextLessonUrl && <Button to={nextLessonUrl} className="mt-4 w-full">Siguiente lección</Button>}
      </aside>
    </div>
  );
}
