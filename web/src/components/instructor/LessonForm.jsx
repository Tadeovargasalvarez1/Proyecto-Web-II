// Formulario de una lección (crear o editar). El tipo solo se elige al crear.
import { useForm } from 'react-hook-form';
import Input from '../ui/Input.jsx';
import Button from '../ui/Button.jsx';
import { showApiErrors } from '../../utils/forms.js';

export default function LessonForm({ lesson, onSubmit, onCancel }) {
  const isNew = !lesson;
  const { register, handleSubmit, watch, setError, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      title: lesson?.title ?? '',
      type: lesson?.type ?? 'content',
      content: lesson?.content ?? '',
      videoUrl: lesson?.videoUrl ?? '',
      minScore: lesson?.minScore ?? 70,
    },
  });
  const type = watch('type');

  const submit = async (form) => {
    const data = { title: form.title, content: form.content, videoUrl: form.videoUrl };
    if (isNew) data.type = form.type;
    if (form.type === 'quiz') data.minScore = Number(form.minScore);
    try {
      await onSubmit(data);
    } catch (error) {
      setError('root', { message: showApiErrors(error, setError) });
    }
  };

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-3 rounded-xl bg-slate-50 p-4" noValidate>
      <Input id={`title-${lesson?.id ?? 'new'}`} label="Título" error={errors.title?.message}
        {...register('title', { required: 'El título es obligatorio', minLength: { value: 3, message: 'Mínimo 3 caracteres' } })} />
      {isNew && (
        <Input id="type-new" label="Tipo" as="select" {...register('type')}>
          <option value="content">Contenido (texto y video)</option>
          <option value="quiz">Cuestionario</option>
        </Input>
      )}
      <Input id={`content-${lesson?.id ?? 'new'}`} label={type === 'quiz' ? 'Instrucciones (opcional)' : 'Contenido'} as="textarea" rows={4}
        error={errors.content?.message} {...register('content')} />
      <Input id={`video-${lesson?.id ?? 'new'}`} label="Enlace a video (opcional)" type="url" placeholder="https://…"
        error={errors.videoUrl?.message} {...register('videoUrl')} />
      {type === 'quiz' && (
        <Input id={`min-${lesson?.id ?? 'new'}`} label="Nota mínima para aprobar (0-100)" type="number" min={0} max={100}
          error={errors.minScore?.message}
          {...register('minScore', { required: 'Obligatoria', min: { value: 0, message: 'De 0 a 100' }, max: { value: 100, message: 'De 0 a 100' } })} />
      )}

      {errors.root && <p role="alert" className="text-sm text-rose-600">{errors.root.message}</p>}

      <div className="flex gap-2">
        <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Guardando…' : 'Guardar lección'}</Button>
        <Button type="button" variant="secondary" onClick={onCancel}>Cancelar</Button>
      </div>
    </form>
  );
}
