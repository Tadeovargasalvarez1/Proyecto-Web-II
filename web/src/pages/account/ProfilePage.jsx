// RF-03: ver y editar el propio perfil.
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import AuthCard from '../../components/common/AuthCard.jsx';
import Input from '../../components/ui/Input.jsx';
import Button from '../../components/ui/Button.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { updateMeRequest } from '../../services/auth.service.js';
import { showApiErrors } from '../../utils/forms.js';
import { ROLES } from '../../utils/constants.js';

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [message, setMessage] = useState('');
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { name: user.name, email: user.email },
  });

  const onSubmit = async (form) => {
    setMessage('');
    try {
      setUser(await updateMeRequest(form));
      setMessage('Perfil actualizado');
    } catch (error) {
      setMessage(showApiErrors(error, setError));
    }
  };

  return (
    <AuthCard title="Mi perfil">
      <p className="mb-4 text-sm text-slate-600">Rol: <strong>{ROLES[user.role]}</strong></p>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input id="name" label="Nombre" error={errors.name?.message}
          {...register('name', { required: 'El nombre es obligatorio', minLength: { value: 2, message: 'Mínimo 2 caracteres' } })} />
        <Input id="email" label="Correo" type="email" error={errors.email?.message}
          {...register('email', { required: 'El correo es obligatorio' })} />

        {message && <p role="status" className="text-sm text-slate-700">{message}</p>}

        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting ? 'Guardando…' : 'Guardar cambios'}
        </Button>
      </form>
    </AuthCard>
  );
}
