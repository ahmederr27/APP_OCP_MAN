// Barre de navigation supérieure avec notifications et menu utilisateur
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Menu,
  Bell,
  LogOut,
  User,
  Settings,
  ChevronDown,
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

const Header: React.FC<HeaderProps> = ({ onMenuToggle }) => {
  const { user } = useAuthStore();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  // Nombre de notifications non lues
  const { data: nombreNonLues = 0 } = useNombreNotificationsNonLues();

  const handleLogout = () => {
    setIsUserMenuOpen(false);
    logout();
  };

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-border bg-white px-4 shadow-sm">
      {/* Bouton menu hamburger (mobile) */}
      <button
        onClick={onMenuToggle}
        className="rounded-md p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700 lg:hidden"
        aria-label="Ouvrir le menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Titre de la page (desktop) */}
      <div className="hidden lg:flex items-center gap-2">
        <span className="text-sm text-gray-500">OCP Group</span>
        <span className="text-gray-300">•</span>
        <span className="text-sm font-medium text-gray-700">Laverie de Benguerir</span>
      </div>

      {/* Actions à droite */}
      <div className="flex items-center gap-3 ml-auto">
        {/* Bouton notifications */}
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          onClick={() => navigate('/notifications')}
          aria-label={`${nombreNonLues} notifications non lues`}
        >
          <Bell className="h-5 w-5 text-gray-500" />
          {nombreNonLues > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
              {nombreNonLues > 9 ? '9+' : nombreNonLues}
            </span>
          )}
        </Button>

        {/* Menu utilisateur */}
        <div className="relative">
          <button
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-gray-100 transition-colors"
            aria-expanded={isUserMenuOpen}
            aria-haspopup="true"
          >
            <Avatar className="h-8 w-8">
              <AvatarFallback className="gradient-ocp text-white text-xs font-semibold">
                {user ? getInitiales(user.prenom, user.nom) : 'U'}
              </AvatarFallback>
            </Avatar>
            <div className="hidden md:flex flex-col items-start">
              <span className="font-medium text-gray-900 leading-tight">
                {user ? `${user.prenom} ${user.nom}` : 'Utilisateur'}
              </span>
              <span className="text-xs text-gray-500">
                {user ? RoleLabels[user.role] : ''}
              </span>
            </div>
            <ChevronDown className="h-4 w-4 text-gray-400 hidden md:block" />
          </button>

          {/* Dropdown menu */}
          {isUserMenuOpen && (
            <>
              {/* Overlay pour fermer le menu */}
              <div
                className="fixed inset-0 z-10"
                onClick={() => setIsUserMenuOpen(false)}
                aria-hidden="true"
              />
              <div className="absolute right-0 top-full mt-1 z-20 w-56 rounded-lg border border-border bg-white shadow-lg py-1">
                {/* Informations utilisateur */}
                <div className="px-4 py-3">
                  <p className="text-sm font-medium text-gray-900">
                    {user ? `${user.prenom} ${user.nom}` : ''}
                  </p>
                  <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                </div>
                <Separator />

                {/* Options du menu */}
                <button
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    navigate('/profil');
                  }}
                  className="flex w-full items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <User className="h-4 w-4 text-gray-400" />
                  Mon profil
                </button>
                <button
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    navigate('/parametres');
                  }}
                  className="flex w-full items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <Settings className="h-4 w-4 text-gray-400" />
                  Paramètres
                </button>

                <Separator />

                {/* Déconnexion */}
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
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
