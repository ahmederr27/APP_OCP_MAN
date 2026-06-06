// Composant de protection des routes privées
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { type Role, Role as RoleEnum } from '@/types/auth';

interface PrivateRouteProps {
  children: React.ReactNode;
  roles?: Role[];
}

/** Première page accessible selon le rôle de l'utilisateur. */
const getHomePage = (role: Role): string => {
  switch (role) {
    case RoleEnum.TECHNICIEN: return '/interventions';
    default:                   return '/dashboard';
  }
};

/**
 * Protège les routes : redirige vers /login si non connecté,
 * vers la page d'accueil du rôle si le rôle ne donne pas accès.
 */
const PrivateRoute: React.FC<PrivateRouteProps> = ({ children, roles }) => {
  const { user, accessToken } = useAuthStore();
  const location = useLocation();

  if (!accessToken || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles && roles.length > 0 && !roles.includes(user.role)) {
    return <Navigate to={getHomePage(user.role)} replace />;
  }

  return <>{children}</>;
};

export default PrivateRoute;
