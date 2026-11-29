// Estado global de autenticación: usuario actual, login, registro, logout y actualización del perfil.
import { createContext, useEffect, useMemo, useState } from 'react';
import { LOGOUT_EVENT, TOKEN_KEY } from '../services/api.js';
import { loginRequest, meRequest, registerRequest } from '../services/auth.service.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_KEY)));

  // Si hay un token guardado, recupera el usuario al recargar la página (RT-F02).
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return;
    meRequest()
      .then(setUser)
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setLoading(false));
  }, []);

  // El cliente Axios avisa cuando la API responde 401 (RT-F03).
  useEffect(() => {
    const onLogout = () => setUser(null);
    window.addEventListener(LOGOUT_EVENT, onLogout);
    return () => window.removeEventListener(LOGOUT_EVENT, onLogout);
  }, []);

  const value = useMemo(() => {
    const startSession = ({ user: newUser, token }) => {
      localStorage.setItem(TOKEN_KEY, token);
      setUser(newUser);
      return newUser;
    };

    return {
      user,
      loading,
      isAuthenticated: Boolean(user),
      login: async (form) => startSession(await loginRequest(form)),
      register: async (form) => startSession(await registerRequest(form)),
      setUser,
      logout: () => {
        localStorage.removeItem(TOKEN_KEY);
        setUser(null);
      },
    };
  }, [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
