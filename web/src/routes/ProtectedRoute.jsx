// Protege por sesión y, si se indica, por rol (RT-F01).
// <ProtectedRoute />                  → cualquier usuario con sesión
// <ProtectedRoute role="instructor" /> → solo instructores
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { homeFor } from '../utils/constants.js';

export default function ProtectedRoute({ role }) {
  const { user, loading } = useAuth();

  if (loading) return <p className="p-8 text-center text-slate-500">Cargando…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to={homeFor(user.role)} replace />;
  return <Outlet />;
}
