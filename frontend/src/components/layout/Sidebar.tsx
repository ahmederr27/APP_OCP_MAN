// Barre de navigation latérale avec groupes et visibilité basée sur les rôles
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Wrench,
  Calendar,
  Settings2,
  Package,
  Truck,
  Bell,
  MessageCircle,
  FileText,
  Users,
  X,
  LogOut,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import { useAuth } from '@/hooks/useAuth';
import { useNombreNotificationsNonLues } from '@/hooks/useNotifications';
import { getInitiales, truncate } from '@/lib/utils';
import { Role, RoleLabels } from '@/types/auth';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

// Définition d'un élément de navigation
interface NavItem {
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  roles?: Role[];
  badge?: boolean;
  badgeColor?: 'red' | 'green';
}

// Définition d'un groupe de navigation
interface NavGroup {
  label: string;
  items: NavItem[];
}

// Groupes et routes de navigation
const navGroups: NavGroup[] = [
  {
    label: 'PRINCIPAL',
    items: [
      {
        label: 'Dashboard',
        path: '/dashboard',
        icon: LayoutDashboard,
        roles: [Role.ADMIN, Role.RESPONSABLE, Role.INGENIEUR],
      },
      {
        label: 'Interventions',
        path: '/interventions',
        icon: Wrench,
      },
      {
        label: 'Calendrier',
        path: '/calendrier',
        icon: Calendar,
      },
    ],
  },
  {
    label: 'GESTION',
    items: [
      {
        label: 'Équipements',
        path: '/equipements',
        icon: Settings2,
      },
      {
        label: 'Stock',
        path: '/stock',
        icon: Package,
      },
      {
        label: 'Fournisseurs',
        path: '/fournisseurs',
        icon: Truck,
        roles: [Role.ADMIN, Role.RESPONSABLE, Role.INGENIEUR],
      },
    ],
  },
  {
    label: 'COMMUNICATION',
    items: [
      {
        label: 'Notifications',
        path: '/notifications',
        icon: Bell,
        badge: true,
        badgeColor: 'red',
      },
      {
        label: 'Chat',
        path: '/chat',
        icon: MessageCircle,
        badge: false,
        badgeColor: 'green',
      },
    ],
  },
  {
    label: 'RAPPORTS',
    items: [
      {
        label: 'Rapports',
        path: '/rapports',
        icon: FileText,
        roles: [Role.ADMIN, Role.RESPONSABLE, Role.INGENIEUR],
      },
      {
        label: 'Utilisateurs',
        path: '/utilisateurs',
        icon: Users,
        roles: [Role.ADMIN],
      },
    ],
  },
];

// Couleurs de fond des badges de rôle
const roleColors: Record<Role, string> = {
  [Role.ADMIN]: 'bg-red-500/10 text-red-500',
  [Role.RESPONSABLE]: 'bg-blue-500/10 text-blue-500',
  [Role.INGENIEUR]: 'bg-amber-500/10 text-amber-600',
  [Role.TECHNICIEN]: 'bg-purple-500/10 text-purple-600',
};

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user } = useAuthStore();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Nombre de notifications non lues pour le badge
  const { data: nombreNonLues = 0 } = useNombreNotificationsNonLues();

  // Déconnexion et redirection
  const handleLogout = () => {
    onClose();
    logout();
  };

  // Vérifier si un item est accessible selon le rôle
  const estAutorise = (item: NavItem): boolean => {
    if (!item.roles) return true;
    if (!user) return false;
    return item.roles.includes(user.role);
  };

  // Vérifier si un item est actif
  const estActif = (path: string): boolean => {
    if (path === '/dashboard') return location.pathname === path;
    return location.pathname.startsWith(path);
  };

  return (
    <>
      {/* Sidebar */}
      <aside
        className={cn(
          'fixed left-0 top-0 z-30 h-full w-64 flex flex-col transition-transform duration-300 ease-in-out',
          'lg:static lg:z-auto lg:translate-x-0',
          'border-r',
          isOpen ? 'translate-x-0' : '-translate-x-full',
        )}
        style={{
          backgroundColor: 'rgba(255,255,255,0.72)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderColor: 'rgba(255,255,255,0.3)',
          boxShadow: '2px 0 24px rgba(0,0,0,0.08)',
        }}
      >
        {/* ══════════════════════════════════════════
            En-tête : Logo OCP + bouton fermeture
            ══════════════════════════════════════════ */}
        <div className="flex h-16 items-center justify-between px-4 gradient-ocp flex-shrink-0">
          <div className="flex items-center gap-3">
            {/* Logo OCP */}
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15 flex-shrink-0">
              <img
                src="/ocp-logo.png"
                alt="OCP Group"
                className="h-7 w-7 object-contain"
                onError={(e) => {
                  // Fallback texte si le logo n'est pas disponible
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  const parent = target.parentElement;
                  if (parent) {
                    parent.innerHTML = '<span class="text-white font-bold text-sm">OCP</span>';
                  }
                }}
              />
            </div>
            <div>
              <p className="text-sm font-bold text-white leading-tight">GMAO OCP</p>
              <p className="text-[11px] text-white/65 leading-tight">Laverie Benguerir</p>
            </div>
          </div>

          {/* Bouton fermeture mobile */}
          <button
            onClick={onClose}
            className="lg:hidden rounded-md p-1.5 text-white/70 hover:text-white hover:bg-white/15 transition-colors"
            aria-label="Fermer le menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* ══════════════════════════════════════════
            Navigation avec groupes
            ══════════════════════════════════════════ */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {navGroups.map((group) => {
            // Filtrer les items accessibles
            const itemsAutorises = group.items.filter(estAutorise);
            if (itemsAutorises.length === 0) return null;

            return (
              <div key={group.label}>
                {/* Label du groupe */}
                <p
                  className="mb-1.5 px-2 text-[10px] font-semibold tracking-widest"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {group.label}
                </p>

                {/* Items du groupe */}
                <ul className="space-y-0.5">
                  {itemsAutorises.map((item) => {
                    const Icon = item.icon;
                    const actif = estActif(item.path);
                    // Badge spécial pour notifications
                    const badgeCount = item.path === '/notifications' ? nombreNonLues : 0;

                    return (
                      <li key={item.path}>
                        <NavLink
                          to={item.path}
                          onClick={onClose}
                          className={cn(
                            'relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 group',
                            actif
                              ? 'text-white'
                              : 'hover:bg-[var(--ocp-green-light)] dark:hover:bg-[#1E2D24]',
                          )}
                          style={
                            actif
                              ? { backgroundColor: 'var(--ocp-green)' }
                              : { color: 'var(--text-secondary)' }
                          }
                        >
                          {/* Barre active gauche */}
                          {actif && (
                            <span
                              className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full"
                              style={{ backgroundColor: 'rgba(255,255,255,0.6)' }}
                            />
                          )}

                          {/* Icône */}
                          <Icon
                            className={cn(
                              'h-4.5 w-4.5 shrink-0 transition-colors',
                              actif
                                ? 'text-white'
                                : 'text-[var(--text-muted)] group-hover:text-[var(--ocp-green)]',
                            )}
                          />

                          {/* Label */}
                          <span className="flex-1 leading-tight">{item.label}</span>

                          {/* Badge notifications (rouge, pulse) */}
                          {item.badge && badgeCount > 0 && (
                            <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white animate-[pulse-dot_1.5s_ease-in-out_infinite]">
                              {badgeCount > 99 ? '99+' : badgeCount}
                            </span>
                          )}

                          {/* Badge chat (vert, statique) */}
                          {item.path === '/chat' && item.badgeColor === 'green' && (
                            <span className="flex h-2 w-2 rounded-full bg-green-400" />
                          )}
                        </NavLink>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>

        {/* ══════════════════════════════════════════
            Pied de sidebar : profil + déconnexion
            ══════════════════════════════════════════ */}
        {user && (
          <div
            className="flex-shrink-0 border-t p-3"
            style={{ borderColor: 'var(--border)' }}
          >
            {/* Profil utilisateur */}
            <button
              onClick={() => {
                onClose();
                navigate('/profil');
              }}
              className="flex w-full items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-[var(--surface-2)] mb-1"
            >
              {/* Avatar initiales */}
              <div
                className="flex h-9 w-9 items-center justify-center rounded-full text-white text-xs font-bold flex-shrink-0 shadow-ocp"
                style={{ backgroundColor: 'var(--ocp-green)' }}
              >
                {getInitiales(user.prenom, user.nom)}
              </div>
              <div className="flex-1 min-w-0 text-left">
                <p
                  className="text-sm font-semibold leading-tight truncate"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {truncate(`${user.prenom} ${user.nom}`, 20)}
                </p>
                {/* Badge rôle */}
                <span
                  className={cn(
                    'inline-block mt-0.5 text-[10px] font-medium px-1.5 py-0.5 rounded-full',
                    roleColors[user.role],
                  )}
                >
                  {RoleLabels[user.role]}
                </span>
              </div>
            </button>

            {/* Bouton déconnexion */}
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-red-600"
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
