import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import AuthCard from '../../components/common/AuthCard.jsx';
import Input from '../../components/ui/Input.jsx';
import Button from '../../components/ui/Button.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { getErrorMessage } from '../../services/api.js';

export default function RegisterPage() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async (form) => {
    setServerError('');
    try {
      await registerUser(form);
      navigate('/dashboard');
    } catch (error) {
      setServerError(getErrorMessage(error));
    }
  };

  return (
    <AuthCard title="Crear cuenta">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input id="name" label="Nombre" autoComplete="name"
          error={errors.name?.message}
          {...register('name', { required: 'El nombre es obligatorio', minLength: { value: 2, message: 'Mínimo 2 caracteres' } })} />
        <Input id="email" label="Correo" type="email" autoComplete="email"
          error={errors.email?.message}
          {...register('email', { required: 'El correo es obligatorio' })} />
        <Input id="password" label="Contraseña" type="password" autoComplete="new-password"
          error={errors.password?.message}
          {...register('password', { required: 'La contraseña es obligatoria', minLength: { value: 8, message: 'Mínimo 8 caracteres' } })} />

        {serverError && <p role="alert" className="text-sm text-rose-600">{serverError}</p>}

        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting ? 'Creando cuenta…' : 'Registrarme'}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-600">
        ¿Ya tienes cuenta? <Link to="/login" className="font-semibold text-brand-600">Inicia sesión</Link>
      </p>
    </AuthCard>
  );
}
