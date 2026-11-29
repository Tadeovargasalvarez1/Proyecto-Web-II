import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import AuthCard from '../../components/common/AuthCard.jsx';
import Input from '../../components/ui/Input.jsx';
import Button from '../../components/ui/Button.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { showApiErrors } from '../../utils/forms.js';
import { homeFor } from '../../utils/constants.js';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async (form) => {
    setServerError('');
    try {
      const user = await login(form);
      navigate(homeFor(user.role));
    } catch (error) {
      setServerError(showApiErrors(error, setError));
    }
  };

  return (
    <AuthCard title="Iniciar sesión">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input id="email" label="Correo" type="email" autoComplete="email"
          error={errors.email?.message}
          {...register('email', { required: 'El correo es obligatorio' })} />
        <Input id="password" label="Contraseña" type="password" autoComplete="current-password"
          error={errors.password?.message}
          {...register('password', { required: 'La contraseña es obligatoria' })} />

        {serverError && <p role="alert" className="text-sm text-rose-600">{serverError}</p>}

        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting ? 'Entrando…' : 'Entrar'}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-600">
        ¿No tienes cuenta? <Link to="/register" className="font-semibold text-brand-600">Regístrate</Link>
      </p>
    </AuthCard>
  );
}
