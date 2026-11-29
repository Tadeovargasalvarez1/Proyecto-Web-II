// Solo deja pasar a usuarios autenticados; si no, redirige al login.
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';

export default function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return <p className="p-8 text-center text-slate-500">Cargando…</p>;
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
}
