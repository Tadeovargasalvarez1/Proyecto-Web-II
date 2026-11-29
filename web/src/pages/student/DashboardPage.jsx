// Panel del estudiante. "Mis cursos" con progreso (RF-13) llega con el módulo de inscripciones.
import Button from '../../components/ui/Button.jsx';
import { useAuth } from '../../hooks/useAuth.js';

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold text-slate-900">Hola, {user.name}</h1>
      <p className="mt-2 text-slate-600">Aquí aparecerán los cursos en los que te inscribas y tu progreso.</p>
      <Button to="/cursos" className="mt-8">Explorar cursos</Button>
    </section>
  );
}
