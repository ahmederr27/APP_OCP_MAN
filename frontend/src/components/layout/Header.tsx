// Barre de navigation supérieure — design sobre et élégant
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Menu,
  Bell,
  LogOut,
  User,
  Settings,
  ChevronDown,
  Search,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { useAuthStore } from '@/store/authStore';
import { useAuth } from '@/hooks/useAuth';
import { useNombreNotificationsNonLues } from '@/hooks/useNotifications';
import { getInitiales } from '@/lib/utils';
import { RoleLabels } from '@/types/auth';

interface HeaderProps {
  onMenuToggle: () => void;
}

// Mapping des routes vers des libellés de navigation (breadcrumb)
const PAGE_LABELS: Record<string, string> = {
  '/dashboard': 'Tableau de bord',
  '/interventions': 'Interventions',
  '/equipements': 'Équipements',
  '/stock': 'Stock & Pièces',
  '/calendrier': 'Calendrier',
  '/notifications': 'Notifications',
  '/utilisateurs': 'Utilisateurs',
  '/rapports': 'Rapports',
  '/parametres': 'Paramètres',
  '/profil': 'Mon profil',
};

const Header: React.FC<HeaderProps> = ({ onMenuToggle }) => {
  const { user } = useAuthStore();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  // Nombre de notifications non lues
  const { data: nombreNonLues = 0 } = useNombreNotificationsNonLues();

  // Détermine le titre de la page courante
  const pageTitle =
    Object.entries(PAGE_LABELS).find(([path]) =>
      location.pathname === path || (path !== '/dashboard' && location.pathname.startsWith(path)),
    )?.[1] ?? 'GMAO OCP';

  const handleLogout = () => {
    setIsUserMenuOpen(false);
    logout();
  };

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 lg:px-6">
      {/* ── Gauche : burger + breadcrumb ── */}
      <div className="flex items-center gap-4">
        {/* Bouton hamburger — mobile */}
        <button
          onClick={onMenuToggle}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors lg:hidden"
          aria-label="Ouvrir le menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Breadcrumb — desktop */}
        <div className="hidden lg:flex items-center gap-2 text-sm">
          <span className="text-slate-400 font-medium">OCP Group</span>
          <span className="text-slate-300">/</span>
          <span className="text-slate-400 font-medium">Laverie de Benguerir</span>
          <span className="text-slate-300">/</span>
          <span className="font-semibold text-slate-800">{pageTitle}</span>
        </div>

        {/* Titre de page — mobile */}
        <span className="lg:hidden text-sm font-semibold text-slate-800">{pageTitle}</span>
      </div>

      {/* ── Droite : recherche + cloche + avatar ── */}
      <div className="flex items-center gap-2">
        {/* Barre de recherche rapide — desktop */}
        <div
          className={`hidden md:flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition-all duration-200 ${
            isSearchFocused
              ? 'border-[#00843D] ring-2 ring-[#00843D]/15 bg-white'
              : 'border-slate-200 bg-slate-50 hover:border-slate-300'
          }`}
        >
          <Search className="h-3.5 w-3.5 text-slate-400 flex-shrink-0" />
          <input
            type="text"
            placeholder="Recherche rapide..."
            className="bg-transparent outline-none placeholder:text-slate-400 text-slate-700 w-44 text-xs"
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setIsSearchFocused(false)}
          />
        </div>

        {/* Bouton notifications avec badge */}
        <Button
          variant="ghost"
          size="icon"
          className="relative h-9 w-9 rounded-lg hover:bg-slate-100 text-slate-500"
          onClick={() => navigate('/notifications')}
          aria-label={`${nombreNonLues} notification${nombreNonLues > 1 ? 's' : ''} non lue${nombreNonLues > 1 ? 's' : ''}`}
        >
          <Bell className="h-4.5 w-4.5" />
          {nombreNonLues > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4.5 w-4.5 min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white shadow-sm">
              {nombreNonLues > 9 ? '9+' : nombreNonLues}
            </span>
          )}
        </Button>

        {/* Séparateur vertical */}
        <div className="hidden md:block h-6 w-px bg-slate-200 mx-1" />

        {/* Menu utilisateur */}
        <div className="relative">
          <button
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-slate-100 transition-colors"
            aria-expanded={isUserMenuOpen}
            aria-haspopup="true"
          >
            <Avatar className="h-8 w-8 ring-2 ring-[#E8F5EE]">
              <AvatarFallback className="gradient-ocp text-white text-xs font-bold">
                {user ? getInitiales(user.prenom, user.nom) : 'U'}
              </AvatarFallback>
            </Avatar>
            <div className="hidden md:flex flex-col items-start">
              <span className="text-sm font-semibold text-slate-900 leading-tight">
                {user ? `${user.prenom} ${user.nom}` : 'Utilisateur'}
              </span>
              <span className="text-[11px] text-slate-500 font-medium">
                {user ? RoleLabels[user.role] : ''}
              </span>
            </div>
            <ChevronDown
              className={`hidden md:block h-3.5 w-3.5 text-slate-400 transition-transform duration-200 ${
                isUserMenuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* Dropdown utilisateur */}
          {isUserMenuOpen && (
            <>
              {/* Overlay pour fermer */}
              <div
                className="fixed inset-0 z-10"
                onClick={() => setIsUserMenuOpen(false)}
                aria-hidden="true"
              />

              {/* Menu déroulant */}
              <div className="absolute right-0 top-full mt-2 z-20 w-60 rounded-xl border border-slate-200 bg-white shadow-card-hover py-1.5 animate-scale-in">
                {/* Informations utilisateur */}
                <div className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full gradient-ocp text-white text-sm font-bold">
                      {user ? getInitiales(user.prenom, user.nom) : 'U'}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {user ? `${user.prenom} ${user.nom}` : ''}
                      </p>
                      <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Mon profil */}
                <button
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    navigate('/profil');
                  }}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  <User className="h-4 w-4 text-slate-400" />
                  Mon profil
                </button>

                {/* Paramètres */}
                <button
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    navigate('/parametres');
                  }}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  <Settings className="h-4 w-4 text-slate-400" />
                  Paramètres
                </button>

                <Separator />

                {/* Déconnexion */}
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  Se déconnecter
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
