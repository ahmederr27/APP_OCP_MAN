// Configuration du routeur React Router v6
import { createBrowserRouter, Navigate } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import PrivateRoute from '@/components/layout/PrivateRoute';
import LoginPage from '@/pages/LoginPage';
import DashboardPage from '@/pages/DashboardPage';
import InterventionsPage from '@/pages/InterventionsPage';
import EquipementsPage from '@/pages/EquipementsPage';
import StockPage from '@/pages/StockPage';
import CalendrierPage from '@/pages/CalendrierPage';
import NotificationsPage from '@/pages/NotificationsPage';
import ProfilePage from '@/pages/ProfilePage';
import ParametresPage from '@/pages/ParametresPage';
import UsersPage from '@/pages/UsersPage';
import RapportsPage from '@/pages/RapportsPage';
import NotFoundPage from '@/pages/NotFoundPage';
import { Role } from '@/types/auth';

// Composant de redirection de la racine vers le dashboard
const RedirectToDashboard: React.FC = () => <Navigate to="/dashboard" replace />;

/**
 * Configuration des routes de l'application GMAO
 * Les routes privées nécessitent une authentification via PrivateRoute
 */
export const router = createBrowserRouter([
  {
    // Route de connexion (publique)
    path: '/login',
    element: <LoginPage />,
  },
  {
    // Routes protégées avec le layout principal
    path: '/',
    element: (
      <PrivateRoute>
        <Layout />
      </PrivateRoute>
    ),
    children: [
      {
        // Redirection de la racine vers le dashboard
        index: true,
        element: <RedirectToDashboard />,
      },
      {
        path: 'dashboard',
        element: (
          <PrivateRoute roles={[Role.ADMIN, Role.RESPONSABLE, Role.INGENIEUR]}>
            <DashboardPage />
          </PrivateRoute>
        ),
      },
      {
        path: 'interventions',
        element: (
          <PrivateRoute>
            <InterventionsPage />
          </PrivateRoute>
        ),
      },
      {
        path: 'equipements',
        element: (
          <PrivateRoute>
            <EquipementsPage />
          </PrivateRoute>
        ),
      },
      {
        path: 'stock',
        element: (
          <PrivateRoute>
            <StockPage />
          </PrivateRoute>
        ),
      },
      {
        path: 'calendrier',
        element: (
          <PrivateRoute>
            <CalendrierPage />
          </PrivateRoute>
        ),
      },
      {
        path: 'notifications',
        element: (
          <PrivateRoute>
            <NotificationsPage />
          </PrivateRoute>
        ),
      },
      {
        path: 'utilisateurs',
        element: (
          <PrivateRoute roles={[Role.ADMIN]}>
            <UsersPage />
          </PrivateRoute>
        ),
      },
      {
        path: 'rapports',
        element: (
          <PrivateRoute roles={[Role.ADMIN, Role.RESPONSABLE, Role.INGENIEUR]}>
            <RapportsPage />
          </PrivateRoute>
        ),
      },
      {
        path: 'parametres',
        element: (
          <PrivateRoute roles={[Role.ADMIN]}>
            <ParametresPage />
          </PrivateRoute>
        ),
      },
      {
        path: 'profil',
        element: (
          <PrivateRoute>
            <ProfilePage />
          </PrivateRoute>
        ),
      },
    ],
  },
  {
    // Page 404
    path: '*',
    element: <NotFoundPage />,
  },
]);
