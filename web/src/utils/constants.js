// Valores y etiquetas que comparten varias pantallas (deben coincidir con la API).
export const CATEGORIES = ['Programación', 'Diseño', 'Idiomas', 'Negocios', 'Otros'];

export const LEVELS = { basico: 'Básico', intermedio: 'Intermedio', avanzado: 'Avanzado' };

export const STATUS = { draft: 'Borrador', published: 'Publicado', archived: 'Archivado' };

export const ROLES = { student: 'Estudiante', instructor: 'Instructor' };

// Página de inicio de cada rol después de iniciar sesión.
export const homeFor = (role) => (role === 'instructor' ? '/instructor/cursos' : '/dashboard');
