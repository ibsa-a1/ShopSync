import { useState, useContext, useCallback } from 'react';
import { AuthContext } from '@/context/auth.context.js';
import * as authApi from '@/services/auth.api.js';

export function useAuth() {
  const { user, isAuthenticated, login: contextLogin, logout: contextLogout } =
    useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const login = useCallback(
    async (email, password) => {
      setLoading(true);
      setError(null);
      try {
        const { data } = await authApi.login(email, password);
        const { token, user: authUser } = data.data;
        contextLogin(token, authUser);
        return authUser;
    } catch (err) {
      const message = err.response?.data?.message || 'Login failed';
      setError(message);
      throw new Error(message, { cause: err });
      } finally {
        setLoading(false);
      }
    },
    [contextLogin]
  );

  const logout = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await authApi.logout();
    } catch {
      // Logout is client-side; ignore API errors
    } finally {
      contextLogout();
      setLoading(false);
    }
  }, [contextLogout]);

  return { user, isAuthenticated, login, logout, loading, error };
}
