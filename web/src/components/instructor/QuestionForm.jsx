// Formulario de una pregunta de opción múltiple: enunciado, hasta 4 opciones y cuál es la correcta.
import { useForm } from 'react-hook-form';
import Input from '../ui/Input.jsx';
import Button from '../ui/Button.jsx';
import { showApiErrors } from '../../utils/forms.js';

const SLOTS = [0, 1, 2, 3];

export default function QuestionForm({ question, onSubmit, onCancel }) {
  const { register, handleSubmit, setError, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      statement: question?.statement ?? '',
      options: SLOTS.map((slot) => question?.options[slot] ?? ''),
      correct: String(question?.correctIndex ?? 0),
    },
  });

  const submit = async (form) => {
    // Se ignoran las opciones vacías; la correcta se recalcula sobre las que quedan.
    const filled = SLOTS.filter((slot) => form.options[slot].trim());
    const correctSlot = Number(form.correct);
    if (filled.length < 2) return setError('root', { message: 'Escribe al menos 2 opciones' });
    if (!filled.includes(correctSlot)) return setError('correct', { message: 'La opción correcta no puede estar vacía' });

    try {
      await onSubmit({
        statement: form.statement,
        options: filled.map((slot) => form.options[slot].trim()),
        correctIndex: filled.indexOf(correctSlot),
      });
      if (!question) reset();
    } catch (error) {
      setError('root', { message: showApiErrors(error, setError) });
    }
    return undefined;
  };

  const key = question?.id ?? 'new';

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-3 rounded-xl bg-white p-4 ring-1 ring-slate-200" noValidate>
      <Input id={`statement-${key}`} label="Pregunta" error={errors.statement?.message}
        {...register('statement', { required: 'La pregunta es obligatoria', minLength: { value: 3, message: 'Mínimo 3 caracteres' } })} />

      <fieldset>
        <legend className="text-sm font-medium text-slate-700">Opciones (marca la correcta)</legend>
        <div className="mt-1 space-y-2">
          {SLOTS.map((slot) => (
            <div key={slot} className="flex items-center gap-2">
              <input type="radio" value={String(slot)} aria-label={`Opción ${slot + 1} es la correcta`} {...register('correct')} />
              <input
                aria-label={`Opción ${slot + 1}`}
                placeholder={`Opción ${slot + 1}${slot > 1 ? ' (opcional)' : ''}`}
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5"
                {...register(`options.${slot}`)}
              />
            </div>
          ))}
        </div>
        {errors.correct && <p className="mt-1 text-sm text-rose-600">{errors.correct.message}</p>}
      </fieldset>

      {errors.root && <p role="alert" className="text-sm text-rose-600">{errors.root.message}</p>}

      <div className="flex gap-2">
        <Button type="submit" disabled={isSubmitting}>{question ? 'Guardar pregunta' : 'Agregar pregunta'}</Button>
        {onCancel && <Button type="button" variant="secondary" onClick={onCancel}>Cancelar</Button>}
      </div>
    </form>
  );
}
