// Barre de navigation latérale premium — design system OCP
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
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
  LogOut,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import { useAuth } from '@/hooks/useAuth';
import { Role, RoleLabels } from '@/types/auth';
import { getInitiales } from '@/lib/utils';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

// Définition des éléments de navigation avec leurs permissions et groupes
interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  roles?: Role[];
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

// Groupes de navigation organisés par domaine
const navGroups: NavGroup[] = [
  {
    label: 'Tableau de bord',
    items: [
      {
        label: 'Tableau de bord',
        href: '/dashboard',
        icon: LayoutDashboard,
        roles: [Role.ADMIN, Role.RESPONSABLE, Role.INGENIEUR],
      },
    ],
  },
  {
    label: 'Maintenance',
    items: [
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
        label: 'Calendrier',
        href: '/calendrier',
        icon: Calendar,
      },
    ],
  },
  {
    label: 'Stock & Rapports',
    items: [
      {
        label: 'Stock & Pièces',
        href: '/stock',
        icon: Package,
        roles: [Role.ADMIN, Role.RESPONSABLE, Role.INGENIEUR, Role.TECHNICIEN],
      },
      {
        label: 'Rapports',
        href: '/rapports',
        icon: BarChart3,
        roles: [Role.ADMIN, Role.RESPONSABLE, Role.INGENIEUR],
      },
    ],
  },
  {
    label: 'Administration',
    items: [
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
        label: 'Paramètres',
        href: '/parametres',
        icon: Settings,
        roles: [Role.ADMIN],
      },
    ],
  },
];

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user } = useAuthStore();
  const { logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Filtre les items de nav selon le rôle de l'utilisateur
  const filteredGroups = navGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => {
        if (!item.roles) return true;
        if (!user) return false;
        return item.roles.includes(user.role);
      }),
    }))
    .filter((group) => group.items.length > 0);

  const handleLogout = () => {
    onClose();
    logout();
  };

  const handleNavigateProfil = () => {
    onClose();
    navigate('/profil');
  };

  return (
    <>
      {/* Overlay semi-transparent sur mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar — fond blanc avec bordure droite */}
      <aside
        className={cn(
          'fixed left-0 top-0 z-30 flex h-full w-64 flex-col bg-white border-r border-slate-200 transition-transform duration-300 ease-in-out lg:static lg:z-auto lg:translate-x-0',
          isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full',
        )}
      >
        {/* ───── En-tête : branding OCP ───── */}
        <div className="flex h-16 items-center justify-between px-4 gradient-ocp flex-shrink-0">
          <div className="flex items-center gap-3">
            {/* Cercle logo */}
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 ring-1 ring-white/20">
              <img
                src="/ocp-logo.png"
                alt="OCP"
                className="h-7 w-7 object-contain"
                onError={(e) => {
                  // Fallback si le logo n'est pas disponible
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            </div>
            <div>
              <p className="text-sm font-bold text-white tracking-wide">GMAO OCP</p>
              <p className="text-[11px] text-white/65 font-medium">Laverie Benguerir</p>
            </div>
          </div>
          {/* Bouton fermeture — mobile uniquement */}
          <button
            onClick={onClose}
            className="lg:hidden rounded-md p-1.5 text-white/70 hover:text-white hover:bg-white/15 transition-colors"
            aria-label="Fermer le menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* ───── Navigation principale ───── */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-5">
          {filteredGroups.map((group) => (
            <div key={group.label}>
              {/* Label de groupe */}
              <p className="mb-1.5 px-2 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                {group.label}
              </p>

              {/* Items du groupe */}
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    location.pathname === item.href ||
                    (item.href !== '/dashboard' &&
                      location.pathname.startsWith(item.href));

                  return (
                    <li key={item.href}>
                      <NavLink
                        to={item.href}
                        onClick={onClose}
                        className={cn(
                          'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150',
                          isActive
                            ? 'bg-[#E8F5EE] text-[#00843D] font-semibold'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                        )}
                      >
                        <Icon
                          className={cn(
                            'h-4.5 w-4.5 shrink-0 transition-colors',
                            isActive
                              ? 'text-[#00843D]'
                              : 'text-slate-400 group-hover:text-slate-600',
                          )}
                        />
                        <span className="flex-1 truncate">{item.label}</span>
                        {isActive && (
                          <ChevronRight className="h-3 w-3 text-[#00843D] opacity-60" />
                        )}
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* ───── Pied de sidebar : utilisateur + déconnexion ───── */}
        {user && (
          <div className="flex-shrink-0 border-t border-slate-100 p-3">
            {/* Avatar + infos utilisateur */}
            <button
              onClick={handleNavigateProfil}
              className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-slate-50 transition-colors group"
              title="Voir mon profil"
            >
              <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full gradient-ocp text-white text-xs font-bold ring-2 ring-white shadow-sm">
                {getInitiales(user.prenom, user.nom)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-900 truncate">
                  {user.prenom} {user.nom}
                </p>
                <p className="text-[11px] text-slate-400 truncate font-medium">
                  {RoleLabels[user.role]}
                </p>
              </div>
            </button>

            {/* Bouton déconnexion */}
            <button
              onClick={handleLogout}
              className="mt-1 flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-red-500 hover:bg-red-50 hover:text-red-600 transition-colors"
            >
              <LogOut className="h-4 w-4 flex-shrink-0" />
              <span>Se déconnecter</span>
            </button>
          </div>
        )}
      </aside>
    </>
  );
};

export default Sidebar;
