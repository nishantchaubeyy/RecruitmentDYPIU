import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';

interface ProtectedRouteProps {
  /** Roles allowed to access the nested routes. */
  allow: UserRole[];
  /** Where to send unauthenticated users. */
  loginPath: string;
}

/**
 * Route guard. Redirects unauthenticated visitors to the given login page
 * (preserving the intended destination), and blocks users whose role is not
 * permitted for this section.
 */
export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allow, loginPath }) => {
  const { currentUser, isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to={loginPath} replace state={{ from: location.pathname + location.search }} />;
  }

  if (!allow.includes(currentUser.role)) {
    // Logged in but wrong portal — send to the home page appropriate to their role.
    const fallback = currentUser.role === 'applicant' ? '/applicant/dashboard' : '/admin/dashboard';
    return <Navigate to={fallback} replace />;
  }

  return <Outlet />;
};
