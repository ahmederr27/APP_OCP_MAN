// Page 404 - Non trouvée
import { useNavigate } from 'react-router-dom';
import { Home, ArrowLeft, Factory } from 'lucide-react';
import { Button } from '@/components/ui/button';

const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center max-w-md px-6">
        {/* Icône */}
        <div className="flex justify-center mb-6">
          <div className="flex h-24 w-24 items-center justify-center rounded-2xl gradient-ocp opacity-20">
            <Factory className="h-12 w-12 text-white" />
          </div>
        </div>

        {/* Code d'erreur */}
        <h1 className="text-8xl font-bold text-gray-200 mb-2">404</h1>

        {/* Message */}
        <h2 className="text-2xl font-bold text-gray-900 mb-3">Page non trouvée</h2>
        <p className="text-gray-500 mb-8">
          La page que vous recherchez n'existe pas ou a été déplacée.
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button onClick={() => navigate(-1)} variant="outline" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Retour
          </Button>
          <Button onClick={() => navigate('/dashboard')} className="gap-2">
            <Home className="h-4 w-4" />
            Tableau de bord
          </Button>
        </div>

        {/* Footer */}
        <p className="mt-12 text-xs text-gray-400">
          GMAO OCP — Laverie de Benguerir
        </p>
      </div>
    </div>
  );
};

export default NotFoundPage;
