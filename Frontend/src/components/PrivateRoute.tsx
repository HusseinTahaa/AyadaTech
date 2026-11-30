import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import type { UserRole } from '../types';
import { roleHomePath } from '../utils/format';
import toast from 'react-hot-toast';

interface PrivateRouteProps {
  role?: UserRole;
}

export function PrivateRoute({ role }: PrivateRouteProps) {
  const { isAuthenticated, user, requiresPasswordChange } = useAuth();
  const location = useLocation();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (requiresPasswordChange && location.pathname !== '/force-change-password') {
    toast.error('You must change your temporary password before accessing the system.');
    return <Navigate to="/force-change-password" replace />;
  }

  if (role && user.role !== role) {
    return <Navigate to={roleHomePath(user.role)} replace />;
  }

  return <Outlet />;
}
