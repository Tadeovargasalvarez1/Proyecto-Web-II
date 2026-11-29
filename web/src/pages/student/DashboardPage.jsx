// Panel inicial tras iniciar sesión. Los cursos y el progreso se añaden en las siguientes fases.
import { useAuth } from '../../hooks/useAuth.js';

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold text-slate-900">Hola, {user.name}</h1>
      <p className="mt-2 text-slate-600">
        Has iniciado sesión como <strong>{user.role === 'instructor' ? 'instructor' : 'estudiante'}</strong>.
      </p>
      <p className="mt-8 rounded-2xl bg-white p-6 text-slate-500 ring-1 ring-slate-200">
        Aquí aparecerán tus cursos y tu progreso.
      </p>
    </section>
  );
}
