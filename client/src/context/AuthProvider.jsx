import { useState, useCallback, useEffect, useMemo } from 'react';
import { AuthContext } from './auth.context.js';
import { getCurrentUser } from '@/services/auth.api.js';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => sessionStorage.getItem('shopsync_token'));
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);

  const login = useCallback((newToken, newUser) => {
    sessionStorage.setItem('shopsync_token', newToken);
    setToken(newToken);
    setUser(newUser);
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem('shopsync_token');
    setToken(null);
    setUser(null);
  }, []);

  const isAuthenticated = Boolean(token);

  useEffect(() => {
    let cancelled = false;

    if (!token) {
      setAuthChecked(true);
      return () => {
        cancelled = true;
      };
    }

    getCurrentUser()
      .then(({ data }) => {
        if (!cancelled) setUser(data.data.user);
      })
      .catch(() => {
        if (!cancelled) {
          sessionStorage.removeItem('shopsync_token');
          setToken(null);
          setUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) setAuthChecked(true);
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const value = useMemo(
    () => ({ token, user, isAuthenticated, authChecked, login, logout }),
    [token, user, isAuthenticated, authChecked, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
