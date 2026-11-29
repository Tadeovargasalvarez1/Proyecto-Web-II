import { Link, useNavigate } from 'react-router-dom';
import Logo from '../common/Logo.jsx';
import Button from '../ui/Button.jsx';
import { useAuth } from '../../hooks/useAuth.js';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="border-b border-slate-200 bg-white">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link to="/" aria-label="MiniAula, inicio">
          <Logo />
        </Link>

        {user ? (
          <div className="flex items-center gap-3">
            <Link to="/dashboard" className="text-sm font-medium text-slate-700 hover:text-brand-600">Mi panel</Link>
            <Button variant="secondary" onClick={handleLogout}>Salir</Button>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm font-medium text-slate-700 hover:text-brand-600">Entrar</Link>
            <Button to="/register">Registrarse</Button>
          </div>
        )}
      </nav>
    </header>
  );
}
