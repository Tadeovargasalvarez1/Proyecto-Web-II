// Botón del detalle de curso según quién lo mira:
// sin sesión → iniciar sesión · estudiante inscrito → continuar · estudiante sin inscribir → inscribirse (RF-11).
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../ui/Button.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useFetch } from '../../hooks/useFetch.js';
import { enrollInCourse, getCourseProgress } from '../../services/inscripciones.service.js';
import { getErrorMessage } from '../../services/api.js';

// La primera lección pendiente que ya esté abierta; si terminó el curso, la primera.
const nextLesson = (lessons) => lessons.find((lesson) => !lesson.completed && !lesson.locked) || lessons[0];

export default function EnrollButton({ course }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isStudent = user?.role === 'student';
  // Si no está inscrito la API responde 403: se trata como "sin progreso".
  const { data: progress, loading } = useFetch(
    () => (isStudent ? getCourseProgress(course.id).catch(() => null) : Promise.resolve(null)),
    [course.id, isStudent],
  );
  const [error, setError] = useState('');
  const [enrolling, setEnrolling] = useState(false);

  const goToLesson = (lesson) => lesson && navigate(`/cursos/${course.id}/lecciones/${lesson.id}`);

  const handleEnroll = async () => {
    setEnrolling(true);
    setError('');
    try {
      await enrollInCourse(course.id);
      goToLesson(course.lessons[0]);
    } catch (err) {
      setError(getErrorMessage(err));
      setEnrolling(false);
    }
  };

  if (!user) return <Button to="/login">Inicia sesión para inscribirte</Button>;
  if (!isStudent || loading) return null;

  return (
    <div>
      {progress ? (
        <Button onClick={() => goToLesson(nextLesson(progress.lessons))}>
          {progress.percent === 100 ? 'Repasar' : progress.completed ? `Continuar (${progress.percent} %)` : 'Empezar'}
        </Button>
      ) : (
        <Button onClick={handleEnroll} disabled={enrolling}>{enrolling ? 'Inscribiendo…' : 'Inscribirme'}</Button>
      )}
      {error && <p role="alert" className="mt-2 text-sm text-rose-600">{error}</p>}
    </div>
  );
}
