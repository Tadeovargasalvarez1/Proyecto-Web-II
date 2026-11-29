// RF-06: crear (/instructor/cursos/nuevo) o editar (/instructor/cursos/:id) un curso.
// El editor de lecciones y preguntas se añade aquí en la siguiente fase.
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import AuthCard from '../../components/common/AuthCard.jsx';
import Input from '../../components/ui/Input.jsx';
import Button from '../../components/ui/Button.jsx';
import { createCourse, getMyCourses, updateCourse } from '../../services/cursos.service.js';
import { showApiErrors } from '../../utils/forms.js';
import { CATEGORIES, LEVELS } from '../../utils/constants.js';

export default function CourseEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { title: '', description: '', category: CATEGORIES[0], level: 'basico' },
  });

  // shortcut: busca el curso en la lista del instructor; usar GET /instructor/cursos/:id si la lista crece.
  useEffect(() => {
    if (!id) return;
    getMyCourses()
      .then((courses) => {
        const course = courses.find((item) => item.id === id);
        if (course) reset(course); else setServerError('Curso no encontrado');
      })
      .catch((error) => setServerError(showApiErrors(error, setError)));
  }, [id, reset, setError]);

  const onSubmit = async ({ title, description, category, level }) => {
    setServerError('');
    try {
      const form = { title, description, category, level };
      await (id ? updateCourse(id, form) : createCourse(form));
      navigate('/instructor/cursos');
    } catch (error) {
      setServerError(showApiErrors(error, setError));
    }
  };

  return (
    <AuthCard title={id ? 'Editar curso' : 'Nuevo curso'}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input id="title" label="Título" error={errors.title?.message}
          {...register('title', { required: 'El título es obligatorio', minLength: { value: 3, message: 'Mínimo 3 caracteres' } })} />
        <Input id="description" label="Descripción" as="textarea" rows={4} error={errors.description?.message}
          {...register('description', { required: 'La descripción es obligatoria', minLength: { value: 10, message: 'Mínimo 10 caracteres' } })} />
        <Input id="category" label="Categoría" as="select" error={errors.category?.message} {...register('category')}>
          {CATEGORIES.map((name) => <option key={name} value={name}>{name}</option>)}
        </Input>
        <Input id="level" label="Nivel" as="select" error={errors.level?.message} {...register('level')}>
          {Object.entries(LEVELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </Input>

        {serverError && <p role="alert" className="text-sm text-rose-600">{serverError}</p>}

        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting ? 'Guardando…' : 'Guardar'}
        </Button>
      </form>
    </AuthCard>
  );
}
