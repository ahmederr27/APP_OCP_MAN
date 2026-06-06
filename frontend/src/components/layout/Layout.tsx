// Layout principal de l'application avec sidebar et header
import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { useNotificationsWebSocket } from '@/hooks/useNotifications';

/**
 * Layout principal englobant toutes les pages protégées
 * Inclut la sidebar, le header et l'espace de contenu principal
 */
const Layout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Connexion WebSocket pour les notifications temps réel
  useNotificationsWebSocket();

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* Sidebar de navigation */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Contenu principal */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <Header onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />

        {/* Zone de contenu scrollable */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-6 animate-fade-in">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
