// Layout principal de l'application avec sidebar et header
import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { useNotificationsWebSocket } from '@/hooks/useNotifications';

/**
 * Layout principal englobant toutes les pages protégées.
 * Fond slate-50 sur toute la surface, max-width centré pour grands écrans.
 */
const Layout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Connexion WebSocket pour les notifications temps réel
  useNotificationsWebSocket();

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* Barre de navigation latérale */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Zone principale : header + contenu */}
      <div className="flex flex-1 flex-col overflow-hidden min-w-0">
        {/* Header sticky */}
        <Header onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />

        {/* Zone de contenu scrollable */}
        <main className="flex-1 overflow-y-auto bg-slate-50">
          <div className="p-6 animate-fade-in max-w-[1600px] mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
