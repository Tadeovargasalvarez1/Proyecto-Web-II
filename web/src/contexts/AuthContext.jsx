// Estado global de autenticación: usuario actual, login, registro y logout.
import { createContext, useEffect, useMemo, useState } from 'react';
import { TOKEN_KEY } from '../services/api.js';
import { loginRequest, meRequest, registerRequest } from '../services/auth.service.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_KEY)));

  // Si hay un token guardado, recupera el usuario al recargar la página.
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return;
    meRequest()
      .then(setUser)
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setLoading(false));
  }, []);

  const value = useMemo(() => {
    const startSession = ({ user: newUser, token }) => {
      localStorage.setItem(TOKEN_KEY, token);
      setUser(newUser);
    };

    return {
      user,
      loading,
      isAuthenticated: Boolean(user),
      login: async (form) => startSession(await loginRequest(form)),
      register: async (form) => startSession(await registerRequest(form)),
      logout: () => {
        localStorage.removeItem(TOKEN_KEY);
        setUser(null);
      },
    };
  }, [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
