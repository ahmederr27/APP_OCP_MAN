// Barre de navigation latérale avec visibilité basée sur les rôles
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Wrench,
  Settings,
  Package,
  Calendar,
  BarChart3,
  Bell,
  Users,
  Factory,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import { Role } from '@/types/auth';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

// Définition des éléments de navigation avec leurs permissions
interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  roles?: Role[]; // Si non défini, accessible à tous les rôles
}

const navItems: NavItem[] = [
  {
    label: 'Tableau de bord',
    href: '/dashboard',
    icon: LayoutDashboard,
    roles: [Role.ADMIN, Role.RESPONSABLE, Role.INGENIEUR],
  },
  {
    label: 'Interventions',
    href: '/interventions',
    icon: Wrench,
  },
  {
    label: 'Équipements',
    href: '/equipements',
    icon: Factory,
  },
  {
    label: 'Stock & Pièces',
    href: '/stock',
    icon: Package,
    roles: [Role.ADMIN, Role.RESPONSABLE, Role.INGENIEUR, Role.TECHNICIEN],
  },
  {
    label: 'Calendrier',
    href: '/calendrier',
    icon: Calendar,
  },
  {
    label: 'Notifications',
    href: '/notifications',
    icon: Bell,
  },
  {
    label: 'Utilisateurs',
    href: '/utilisateurs',
    icon: Users,
    roles: [Role.ADMIN],
  },
  {
    label: 'Rapports',
    href: '/rapports',
    icon: BarChart3,
    roles: [Role.ADMIN, Role.RESPONSABLE, Role.INGENIEUR],
  },
  {
    label: 'Paramètres',
    href: '/parametres',
    icon: Settings,
    roles: [Role.ADMIN],
  },
];

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user } = useAuthStore();
  const location = useLocation();

  // Filtrer les éléments de navigation selon le rôle de l'utilisateur
  const filteredNavItems = navItems.filter((item) => {
    if (!item.roles) return true;
    if (!user) return false;
    return item.roles.includes(user.role);
  });

  return (
    <>
      {/* Overlay mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/50 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed left-0 top-0 z-30 h-full w-64 transform bg-white shadow-xl transition-transform duration-300 ease-in-out lg:static lg:z-auto lg:shadow-none lg:translate-x-0 border-r border-border',
          isOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        {/* Logo et titre */}
        <div className="flex h-16 items-center justify-between px-4 border-b border-border gradient-ocp">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10">
              <img src="/ocp-logo.png" alt="OCP" className="h-8 w-8 object-contain" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">GMAO OCP</p>
              <p className="text-xs text-white/70">Laverie Benguerir</p>
            </div>
          </div>
          {/* Bouton fermeture mobile */}
          <button
            onClick={onClose}
            className="lg:hidden rounded-md p-1 text-white/70 hover:text-white hover:bg-white/10"
            aria-label="Fermer le menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4">
          <ul className="space-y-1">
            {filteredNavItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                location.pathname === item.href ||
                (item.href !== '/dashboard' && location.pathname.startsWith(item.href));

              return (
                <li key={item.href}>
                  <NavLink
                    to={item.href}
                    onClick={onClose}
                    className={cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200',
                      isActive
                        ? 'bg-primary text-primary-foreground shadow-sm'
                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
                    )}
                  >
                    <Icon
                      className={cn(
                        'h-5 w-5 shrink-0',
                        isActive ? 'text-primary-foreground' : 'text-gray-400',
                      )}
                    />
                    {item.label}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Pied de la sidebar : informations de l'utilisateur */}
        {user && (
          <div className="border-t border-border p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-semibold">
                {user.prenom.charAt(0)}
                {user.nom.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {user.prenom} {user.nom}
                </p>
                <p className="text-xs text-gray-500 truncate">{user.email}</p>
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  );
};

export default Sidebar;
