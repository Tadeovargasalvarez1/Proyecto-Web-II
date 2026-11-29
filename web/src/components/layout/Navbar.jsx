import { Link, useNavigate } from 'react-router-dom';
import Logo from '../common/Logo.jsx';
import Button from '../ui/Button.jsx';
import { useAuth } from '../../hooks/useAuth.js';

const linkClass = 'text-sm font-medium text-slate-700 hover:text-brand-600';

// Enlaces del menú según el rol.
const LINKS = {
  guest: [['/cursos', 'Catálogo'], ['/login', 'Entrar']],
  student: [['/cursos', 'Catálogo'], ['/dashboard', 'Mis cursos'], ['/perfil', 'Perfil']],
  instructor: [['/instructor/cursos', 'Mis cursos'], ['/perfil', 'Perfil']],
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="border-b border-slate-200 bg-white">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <Link to="/" aria-label="MiniAula, inicio">
          <Logo />
        </Link>

        <div className="flex flex-wrap items-center gap-4">
          {LINKS[user?.role || 'guest'].map(([to, label]) => (
            <Link key={to} to={to} className={linkClass}>{label}</Link>
          ))}
          {user
            ? <Button variant="secondary" onClick={handleLogout}>Salir</Button>
            : <Button to="/register">Registrarse</Button>}
        </div>
      </nav>
    </header>
  );
}
