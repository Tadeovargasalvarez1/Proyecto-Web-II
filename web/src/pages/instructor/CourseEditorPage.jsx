// RF-06: crear (/instructor/cursos/nuevo) o editar (/instructor/cursos/:id) un curso.
// Al editar se muestran también sus lecciones y preguntas (RF-08, RF-09, RF-14).
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import Input from '../../components/ui/Input.jsx';
import Button from '../../components/ui/Button.jsx';
import DataState from '../../components/common/DataState.jsx';
import LessonsEditor from '../../components/instructor/LessonsEditor.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { createCourse, updateCourse } from '../../services/cursos.service.js';
import { getEditorCourse } from '../../services/editor.service.js';
import { showApiErrors } from '../../utils/forms.js';
import { CATEGORIES, LEVELS, STATUS } from '../../utils/constants.js';

export default function CourseEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [message, setMessage] = useState('');
  const course = useFetch(() => (id ? getEditorCourse(id) : Promise.resolve(null)), [id]);
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { title: '', description: '', category: CATEGORIES[0], level: 'basico' },
  });

  // Rellena el formulario cuando llega el curso.
  useEffect(() => {
    if (course.data) reset(course.data);
  }, [course.data, reset]);

  const onSubmit = async ({ title, description, category, level }) => {
    setMessage('');
    try {
      const form = { title, description, category, level };
      if (id) {
        await updateCourse(id, form);
        setMessage('Curso guardado');
      } else {
        // Al crear, se pasa directo a la edición para agregar lecciones.
        const created = await createCourse(form);
        navigate(`/instructor/cursos/${created.id}`, { replace: true });
      }
    } catch (error) {
      setMessage(showApiErrors(error, setError));
    }
  };

  return (
    <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <DataState loading={id && course.loading} error={course.error}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-bold text-slate-900">{id ? course.data?.title : 'Nuevo curso'}</h1>
          {course.data && (
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">{STATUS[course.data.status]}</span>
              <Button variant="secondary" to={`/instructor/cursos/${id}/panel`}>Ver panel</Button>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 grid gap-4 rounded-2xl bg-white p-6 ring-1 ring-slate-200 sm:grid-cols-2" noValidate>
          <div className="sm:col-span-2">
            <Input id="title" label="Título" error={errors.title?.message}
              {...register('title', { required: 'El título es obligatorio', minLength: { value: 3, message: 'Mínimo 3 caracteres' } })} />
          </div>
          <div className="sm:col-span-2">
            <Input id="description" label="Descripción" as="textarea" rows={3} error={errors.description?.message}
              {...register('description', { required: 'La descripción es obligatoria', minLength: { value: 10, message: 'Mínimo 10 caracteres' } })} />
          </div>
          <Input id="category" label="Categoría" as="select" error={errors.category?.message} {...register('category')}>
            {CATEGORIES.map((name) => <option key={name} value={name}>{name}</option>)}
          </Input>
          <Input id="level" label="Nivel" as="select" error={errors.level?.message} {...register('level')}>
            {Object.entries(LEVELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </Input>

          <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
            <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Guardando…' : id ? 'Guardar curso' : 'Crear curso'}</Button>
            {message && <p role="status" className="text-sm text-slate-700">{message}</p>}
          </div>
        </form>

        {course.data && <LessonsEditor course={course.data} onChange={course.reload} />}
      </DataState>
    </section>
  );
}
