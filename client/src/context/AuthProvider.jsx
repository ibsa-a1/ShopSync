import { useState, useCallback, useMemo } from 'react';
import { AuthContext } from './auth.context.js';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => sessionStorage.getItem('shopsync_token'));
  const [user, setUser] = useState(null);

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

  const value = useMemo(
    () => ({ token, user, isAuthenticated, login, logout }),
    [token, user, isAuthenticated, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
