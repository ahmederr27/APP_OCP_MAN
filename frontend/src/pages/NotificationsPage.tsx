// Page de liste des notifications de l'utilisateur connecté
import { useState } from 'react';
import { Bell, CheckCheck, AlertTriangle, Info, Package, Wrench } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn, formatRelativeTime } from '@/lib/utils';
import {
  useNotifications,
  useMarquerCommeLu,
  useMarquerToutCommeLu,
} from '@/hooks/useNotifications';
import { TypeNotification, TypeNotificationLabels } from '@/types/notification';
import type { Notification } from '@/types/notification';

// ----- Icône selon le type de notification -----
const iconeParType = (type: TypeNotification) => {
  const classes = 'w-5 h-5';
  switch (type) {
    case TypeNotification.STOCK_CRITIQUE:
      return <Package className={cn(classes, 'text-orange-500')} />;
    case TypeNotification.INTERVENTION_CREEE:
      return <Wrench className={cn(classes, 'text-blue-500')} />;
    case TypeNotification.INTERVENTION_ASSIGNEE:
      return <Wrench className={cn(classes, 'text-purple-500')} />;
    case TypeNotification.INTERVENTION_TERMINEE:
      return <CheckCheck className={cn(classes, 'text-green-500')} />;
    case TypeNotification.MAINTENANCE_PLANIFIEE:
      return <AlertTriangle className={cn(classes, 'text-yellow-500')} />;
    default:
      return <Info className={cn(classes, 'text-gray-500')} />;
  }
};

// ----- Couleur de fond selon le type -----
const fondParType = (type: TypeNotification): string => {
  switch (type) {
    case TypeNotification.STOCK_CRITIQUE:
      return 'bg-orange-50 border-orange-200';
    case TypeNotification.INTERVENTION_CREEE:
      return 'bg-blue-50 border-blue-200';
    case TypeNotification.INTERVENTION_ASSIGNEE:
      return 'bg-purple-50 border-purple-200';
    case TypeNotification.INTERVENTION_TERMINEE:
      return 'bg-green-50 border-green-200';
    case TypeNotification.MAINTENANCE_PLANIFIEE:
      return 'bg-yellow-50 border-yellow-200';
    default:
      return 'bg-gray-50 border-gray-200';
  }
};

// ----- Carte squelette de chargement -----
const SkeletonCard: React.FC = () => (
  <div className="flex items-start gap-4 p-4 border border-slate-100 rounded-xl animate-pulse bg-white">
    <div className="w-10 h-10 rounded-xl bg-slate-100 flex-shrink-0" />
    <div className="flex-1 space-y-2">
      <div className="h-4 bg-slate-100 rounded-lg w-3/4" />
      <div className="h-3 bg-slate-50 rounded-lg w-full" />
      <div className="h-3 bg-slate-50 rounded-lg w-1/3" />
    </div>
  </div>
);

// ----- Carte d'une notification -----
interface CarteNotificationProps {
  notification: Notification;
  onMarquerLu: (id: string) => void;
  isLoading: boolean;
}

const CarteNotification: React.FC<CarteNotificationProps> = ({
  notification,
  onMarquerLu,
  isLoading,
}) => {
  const type = notification.type as TypeNotification;

  return (
    <div
      className={cn(
        'flex items-start gap-4 p-4 border rounded-xl transition-all cursor-pointer hover:shadow-card-hover',
        notification.lu ? 'bg-white border-slate-100 hover:border-slate-200' : fondParType(type),
      )}
      onClick={() => !notification.lu && onMarquerLu(notification.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !notification.lu) {
          onMarquerLu(notification.id);
        }
      }}
    >
      {/* Icône du type */}
      <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center flex-shrink-0 shadow-card">
        {iconeParType(type)}
      </div>

      {/* Contenu */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className={cn('text-sm font-semibold text-slate-900', notification.lu && 'font-medium text-slate-700')}>
            {notification.titre}
          </p>
          {!notification.lu && (
            <Badge className="bg-[#00843D] text-white text-[10px] px-1.5 py-0 flex-shrink-0 font-semibold">
              Nouveau
            </Badge>
          )}
        </div>
        <p className="text-sm text-slate-600 mt-0.5 line-clamp-2 leading-relaxed">{notification.message}</p>
        <div className="flex items-center gap-2 mt-1.5">
          <span className="text-xs text-slate-400 font-medium">
            {TypeNotificationLabels[type] ?? 'Notification'}
          </span>
          <span className="text-xs text-slate-300">·</span>
          <span className="text-xs text-slate-400">{formatRelativeTime(notification.createdAt)}</span>
        </div>
      </div>

      {/* Indicateur non lu */}
      {!notification.lu && (
        <div className="w-2.5 h-2.5 rounded-full bg-[#00843D] flex-shrink-0 mt-1.5" />
      )}

      {/* Spinner lors du marquage */}
      {isLoading && (
        <div className="w-4 h-4 border-2 border-[#00843D] border-t-transparent rounded-full animate-spin flex-shrink-0 mt-1" />
      )}
    </div>
  );
};

// ----- Page principale -----
const NotificationsPage: React.FC = () => {
  const [page] = useState(0);

  const { data, isLoading, error } = useNotifications(page);
  const marquerLuMutation = useMarquerCommeLu();
  const marquerToutLuMutation = useMarquerToutCommeLu();

  const notifications = data?.content ?? [];
  const nonLues = notifications.filter((n) => !n.lu);
  const aNonLues = nonLues.length > 0;

  // Gestion du marquage d'une notification comme lue
  const handleMarquerLu = (id: string) => {
    marquerLuMutation.mutate(id);
  };

  // Gestion du marquage de toutes les notifications comme lues
  const handleMarquerToutLu = () => {
    marquerToutLuMutation.mutate();
  };

  return (
    <div className="space-y-6">
      {/* ── En-tête de la page ── */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl gradient-ocp flex items-center justify-center shadow-sm">
            <Bell className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Notifications</h1>
            <p className="text-sm text-slate-500 font-medium">
              {aNonLues
                ? `${nonLues.length} notification${nonLues.length > 1 ? 's' : ''} non lue${nonLues.length > 1 ? 's' : ''}`
                : 'Toutes les notifications sont lues'}
            </p>
          </div>
        </div>

        {/* Bouton "Tout marquer comme lu" — visible uniquement s'il y a des non-lues */}
        {aNonLues && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleMarquerToutLu}
            disabled={marquerToutLuMutation.isPending}
            className="flex items-center gap-2 border-slate-200 hover:bg-slate-50 rounded-lg font-medium"
          >
            <CheckCheck className="w-4 h-4" />
            Tout marquer comme lu
          </Button>
        )}
      </div>

      {/* Gestion de l'erreur de chargement */}
      {error && (
        <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm font-medium">
          <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          Impossible de charger les notifications. Veuillez réessayer.
        </div>
      )}

      {/* Squelettes de chargement */}
      {isLoading && (
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      )}

      {/* Liste des notifications */}
      {!isLoading && !error && (
        <>
          {notifications.length === 0 ? (
            // État vide
            <div className="flex flex-col items-center justify-center py-20 text-center rounded-xl border border-dashed border-slate-200 bg-white">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
                <Bell className="w-8 h-8 text-slate-300" />
              </div>
              <h3 className="text-base font-semibold text-slate-700 mb-1">Aucune notification</h3>
              <p className="text-sm text-slate-400">
                Vous n'avez reçu aucune notification pour le moment.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map((notification) => (
                <CarteNotification
                  key={notification.id}
                  notification={notification}
                  onMarquerLu={handleMarquerLu}
                  isLoading={
                    marquerLuMutation.isPending &&
                    marquerLuMutation.variables === notification.id
                  }
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default NotificationsPage;
