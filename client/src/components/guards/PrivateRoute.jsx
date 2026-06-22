import { useContext } from 'react';
import { AuthContext } from '@/context/auth.context.js';
import { Navigate, Outlet, useLocation } from 'react-router-dom';

export default function PrivateRoute() {
  const { isAuthenticated } = useContext(AuthContext);
  const { authChecked } = useContext(AuthContext);
  const location = useLocation();

  if (!authChecked) {
    return null;
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}
