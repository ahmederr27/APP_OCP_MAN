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
      return <Info className={cn(classes, 'text-[var(--text-secondary)]')} />;
  }
};

// ----- Couleur de bordure selon le type pour les non-lues -----
const bordureParType = (type: TypeNotification): string => {
  switch (type) {
    case TypeNotification.STOCK_CRITIQUE:       return 'rgba(249,115,22,0.5)';
    case TypeNotification.INTERVENTION_CREEE:   return 'rgba(59,130,246,0.5)';
    case TypeNotification.INTERVENTION_ASSIGNEE:return 'rgba(168,85,247,0.5)';
    case TypeNotification.INTERVENTION_TERMINEE:return 'rgba(34,197,94,0.5)';
    case TypeNotification.MAINTENANCE_PLANIFIEE:return 'rgba(234,179,8,0.5)';
    default:                                    return 'var(--glass-border)';
  }
};

// ----- Carte squelette de chargement -----
const SkeletonCard: React.FC = () => (
  <div
    className="flex items-start gap-4 p-4 border rounded-xl animate-pulse"
    style={{
      background: 'var(--glass-bg-card)',
      backdropFilter: 'blur(14px)',
      WebkitBackdropFilter: 'blur(14px)',
      borderColor: 'var(--glass-border)',
    }}
  >
    <div className="w-10 h-10 rounded-full bg-[var(--surface-2)] flex-shrink-0" />
    <div className="flex-1 space-y-2">
      <div className="h-4 bg-[var(--surface-2)] rounded w-3/4" />
      <div className="h-3 bg-[var(--background)] rounded w-full" />
      <div className="h-3 bg-[var(--background)] rounded w-1/3" />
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
      className="flex items-start gap-4 p-4 border rounded-xl transition-all cursor-pointer hover:shadow-sm"
      style={{
        background: 'var(--glass-bg-card)',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        borderColor: notification.lu ? 'var(--glass-border)' : bordureParType(type),
        boxShadow: '0 4px 24px rgba(0,0,0,0.07)',
      }}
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
      <div className="w-10 h-10 rounded-full bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center flex-shrink-0 shadow-sm">
        {iconeParType(type)}
      </div>

      {/* Contenu */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className={cn('text-sm font-semibold text-[var(--text-primary)]', notification.lu && 'font-medium')}>
            {notification.titre}
          </p>
          {!notification.lu && (
            <Badge className="bg-blue-600 text-white text-[10px] px-1.5 py-0 flex-shrink-0">
              Nouveau
            </Badge>
          )}
        </div>
        <p className="text-sm text-[var(--text-secondary)] mt-0.5 line-clamp-2">{notification.message}</p>
        <div className="flex items-center gap-2 mt-1.5">
          <span className="text-xs text-[var(--text-muted)]">
            {TypeNotificationLabels[type] ?? 'Notification'}
          </span>
          <span className="text-xs text-[var(--text-muted)]">·</span>
          <span className="text-xs text-[var(--text-muted)]">{formatRelativeTime(notification.createdAt)}</span>
        </div>
      </div>

      {/* Indicateur non lu */}
      {!notification.lu && (
        <div className="w-2.5 h-2.5 rounded-full bg-blue-500 flex-shrink-0 mt-1.5" />
      )}

      {/* Spinner lors du marquage */}
      {isLoading && (
        <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin flex-shrink-0 mt-1" />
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
      {/* En-tête de la page */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center">
            <Bell className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[var(--text-primary)]">Notifications</h1>
            <p className="text-sm text-[var(--text-secondary)]">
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
            className="flex items-center gap-2"
          >
            <CheckCheck className="w-4 h-4" />
            Tout marquer comme lu
          </Button>
        )}
      </div>

      {/* Gestion de l'erreur de chargement */}
      {error && (
        <div className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-600 dark:text-red-400 text-sm">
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
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-20 h-20 rounded-2xl bg-[var(--surface-2)] flex items-center justify-center mb-4">
                <Bell className="w-10 h-10 text-[var(--text-muted)]" />
              </div>
              <h3 className="text-lg font-semibold text-[var(--text-secondary)] mb-1">Aucune notification</h3>
              <p className="text-sm text-[var(--text-muted)]">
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
