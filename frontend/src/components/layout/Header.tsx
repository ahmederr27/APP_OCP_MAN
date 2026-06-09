// Barre de navigation supérieure avec recherche, thème et menu utilisateur
import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Menu,
  Bell,
  LogOut,
  User,
  Settings,
  ChevronDown,
  Sun,
  Moon,
  Search,
  ChevronRight,
} from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { useAuthStore } from '@/store/authStore';
import { useAuth } from '@/hooks/useAuth';
import { useNombreNotificationsNonLues } from '@/hooks/useNotifications';
import { useThemeStore } from '@/store/themeStore';
import { getInitiales } from '@/lib/utils';
import { RoleLabels } from '@/types/auth';
import { cn } from '@/lib/utils';

interface HeaderProps {
  onMenuToggle: () => void;
}

// Table de correspondance route → breadcrumb
const BREADCRUMB_MAP: Record<string, string[]> = {
  '/dashboard':     ['Dashboard'],
  '/interventions': ['Interventions'],
  '/calendrier':    ['Calendrier'],
  '/equipements':   ['Gestion', 'Équipements'],
  '/stock':         ['Gestion', 'Stock'],
  '/fournisseurs':  ['Gestion', 'Fournisseurs'],
  '/notifications': ['Communication', 'Notifications'],
  '/chat':          ['Communication', 'Chat'],
  '/rapports':      ['Rapports'],
  '/utilisateurs':  ['Administration', 'Utilisateurs'],
  '/profil':        ['Mon profil'],
  '/parametres':    ['Paramètres'],
};

/**
 * Résoudre le breadcrumb dynamiquement depuis le pathname
 */
function resoudreBreadcrumb(pathname: string): string[] {
  // Chercher la correspondance exacte ou par préfixe
  const entree = Object.entries(BREADCRUMB_MAP).find(
    ([key]) => pathname === key || pathname.startsWith(key + '/'),
  );
  return entree ? entree[1] : ['Application'];
}

const Header: React.FC<HeaderProps> = ({ onMenuToggle }) => {
  const { user } = useAuthStore();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useThemeStore();

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [themeRotating, setThemeRotating] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Nombre de notifications non lues
  const { data: nombreNonLues = 0 } = useNombreNotificationsNonLues();

  // Breadcrumb dynamique
  const breadcrumb = resoudreBreadcrumb(location.pathname);

  // Déconnexion
  const handleLogout = () => {
    setIsUserMenuOpen(false);
    logout();
  };

  // Toggle thème avec animation de rotation
  const handleToggleTheme = () => {
    setThemeRotating(true);
    toggleTheme();
    setTimeout(() => setThemeRotating(false), 400);
  };

  // Fermer le menu utilisateur au clic extérieur
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    if (isUserMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isUserMenuOpen]);

  return (
    <header
      className="sticky top-0 z-10 flex h-16 items-center justify-between border-b px-4 transition-colors duration-300"
      style={{
        backgroundColor: 'rgba(255,255,255,0.72)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderColor: 'rgba(255,255,255,0.3)',
        boxShadow: '0 1px 20px rgba(0,0,0,0.06)',
      }}
    >
      {/* ══════════════════════════════════
          GAUCHE : hamburger + breadcrumb
          ══════════════════════════════════ */}
      <div className="flex items-center gap-3">
        {/* Bouton hamburger mobile */}
        <button
          onClick={onMenuToggle}
          className="rounded-lg p-2 transition-colors lg:hidden"
          style={{ color: 'var(--text-secondary)' }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'var(--surface-2)';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'transparent';
          }}
          aria-label="Ouvrir le menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Breadcrumb dynamique (desktop) */}
        <div className="hidden lg:flex items-center gap-1.5 text-sm">
          {breadcrumb.map((segment, index) => (
            <span key={segment} className="flex items-center gap-1.5">
              {index > 0 && (
                <ChevronRight
                  className="h-3.5 w-3.5 flex-shrink-0"
                  style={{ color: 'var(--text-muted)' }}
                />
              )}
              <span
                className={cn(
                  index === breadcrumb.length - 1
                    ? 'font-semibold'
                    : 'font-normal',
                )}
                style={{
                  color: index === breadcrumb.length - 1
                    ? 'var(--text-primary)'
                    : 'var(--text-muted)',
                }}
              >
                {segment}
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* ══════════════════════════════════
          DROITE : recherche + thème + cloche + avatar
          ══════════════════════════════════ */}
      <div className="flex items-center gap-2">
        {/* Barre de recherche — s'élargit au focus */}
        <div
          className={cn(
            'hidden md:flex items-center gap-2 rounded-lg border px-3 py-1.5 transition-all duration-300 ease-in-out',
            searchFocused ? 'w-64' : 'w-44',
          )}
          style={{
            backgroundColor: 'var(--surface-2)',
            borderColor: searchFocused ? 'var(--ocp-green)' : 'var(--border)',
            boxShadow: searchFocused ? '0 0 0 2px rgba(0,132,61,0.15)' : 'none',
          }}
        >
          <Search
            className="h-3.5 w-3.5 flex-shrink-0 transition-colors"
            style={{ color: searchFocused ? 'var(--ocp-green)' : 'var(--text-muted)' }}
          />
          <input
            type="text"
            placeholder="Rechercher..."
            className="w-full bg-transparent text-xs outline-none"
            style={{ color: 'var(--text-primary)' }}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            aria-label="Recherche globale"
          />
        </div>

        {/* Bouton bascule thème avec rotation 360° */}
        <button
          onClick={handleToggleTheme}
          className="rounded-lg p-2 transition-colors"
          style={{ color: 'var(--text-secondary)' }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'var(--surface-2)';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'transparent';
          }}
          aria-label={theme === 'dark' ? 'Passer en mode clair' : 'Passer en mode sombre'}
        >
          {theme === 'dark' ? (
            <Sun
              className={cn('h-4.5 w-4.5', themeRotating && 'animate-[rotate-full_0.4s_ease-in-out]')}
            />
          ) : (
            <Moon
              className={cn('h-4.5 w-4.5', themeRotating && 'animate-[rotate-full_0.4s_ease-in-out]')}
            />
          )}
        </button>

        {/* Cloche notifications avec badge pulse */}
        <button
          onClick={() => navigate('/notifications')}
          className="relative rounded-lg p-2 transition-colors"
          style={{ color: 'var(--text-secondary)' }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'var(--surface-2)';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'transparent';
          }}
          aria-label={`${nombreNonLues} notification${nombreNonLues > 1 ? 's' : ''} non lue${nombreNonLues > 1 ? 's' : ''}`}
        >
          <Bell className="h-4.5 w-4.5" />
          {nombreNonLues > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white animate-[pulse-dot_1.5s_ease-in-out_infinite]">
              {nombreNonLues > 9 ? '9+' : nombreNonLues}
            </span>
          )}
        </button>

        {/* Séparateur vertical */}
        <div
          className="hidden md:block h-6 w-px mx-1"
          style={{ backgroundColor: 'var(--border)' }}
          aria-hidden="true"
        />

        {/* Menu utilisateur avec dropdown */}
        <div className="relative" ref={userMenuRef}>
          <button
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            className="flex items-center gap-2 rounded-lg px-2 py-1.5 transition-colors"
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'var(--surface-2)';
            }}
            onMouseLeave={(e) => {
              if (!isUserMenuOpen) {
                (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'transparent';
              }
            }}
            aria-expanded={isUserMenuOpen}
            aria-haspopup="true"
            aria-label="Menu utilisateur"
          >
            {/* Avatar initiales */}
            <div
              className="flex h-8 w-8 items-center justify-center rounded-full text-white text-xs font-bold flex-shrink-0"
              style={{ backgroundColor: 'var(--ocp-green)' }}
            >
              {user ? getInitiales(user.prenom, user.nom) : 'U'}
            </div>

            {/* Nom + rôle (desktop) */}
            <div className="hidden md:flex flex-col items-start">
              <span
                className="text-sm font-semibold leading-tight"
                style={{ color: 'var(--text-primary)' }}
              >
                {user ? `${user.prenom} ${user.nom}` : 'Utilisateur'}
              </span>
              <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {user ? RoleLabels[user.role] : ''}
              </span>
            </div>

            <ChevronDown
              className={cn(
                'h-3.5 w-3.5 hidden md:block transition-transform duration-200',
                isUserMenuOpen && 'rotate-180',
              )}
              style={{ color: 'var(--text-muted)' }}
            />
          </button>

          {/* Dropdown utilisateur */}
          {isUserMenuOpen && (
            <div
              className="absolute right-0 top-full mt-2 z-50 w-60 rounded-xl border py-1.5 overflow-hidden"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                boxShadow: 'var(--shadow-lg)',
              }}
            >
              {/* Infos utilisateur en haut */}
              <div className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-full text-white text-sm font-bold flex-shrink-0"
                    style={{ backgroundColor: 'var(--ocp-green)' }}
                  >
                    {user ? getInitiales(user.prenom, user.nom) : 'U'}
                  </div>
                  <div className="min-w-0">
                    <p
                      className="text-sm font-semibold truncate"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {user ? `${user.prenom} ${user.nom}` : ''}
                    </p>
                    {/* Badge rôle vert */}
                    {user && (
                      <span className="inline-block mt-0.5 text-[10px] font-medium px-2 py-0.5 rounded-full bg-[var(--ocp-green-light)] text-[var(--ocp-green)]">
                        {RoleLabels[user.role]}
                      </span>
                    )}
                  </div>
                </div>
                <p
                  className="mt-2 text-xs truncate"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {user?.email}
                </p>
              </div>

              <Separator style={{ backgroundColor: 'var(--border)' }} />

              {/* Navigation du dropdown */}
              <div className="py-1">
                <button
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    navigate('/profil');
                  }}
                  className="flex w-full items-center gap-3 px-4 py-2 text-sm transition-colors"
                  style={{ color: 'var(--text-secondary)' }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'var(--surface-2)';
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'transparent';
                  }}
                >
                  <User className="h-4 w-4" style={{ color: 'var(--text-muted)' }} />
                  Mon profil
                </button>

                <button
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    navigate('/parametres');
                  }}
                  className="flex w-full items-center gap-3 px-4 py-2 text-sm transition-colors"
                  style={{ color: 'var(--text-secondary)' }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'var(--surface-2)';
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'transparent';
                  }}
                >
                  <Settings className="h-4 w-4" style={{ color: 'var(--text-muted)' }} />
                  Paramètres
                </button>
              </div>

              <Separator style={{ backgroundColor: 'var(--border)' }} />

              {/* Déconnexion */}
              <div className="py-1">
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 px-4 py-2 text-sm text-red-500 transition-colors"
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'rgb(254 242 242 / 0.8)';
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'transparent';
                  }}
                >
                  <LogOut className="h-4 w-4" />
                  Se déconnecter
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
