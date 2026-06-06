// Types pour les notifications temps réel

/**
 * Types de notifications
 */
export enum TypeNotification {
  INTERVENTION_CREEE = 'INTERVENTION_CREEE',
  INTERVENTION_ASSIGNEE = 'INTERVENTION_ASSIGNEE',
  INTERVENTION_TERMINEE = 'INTERVENTION_TERMINEE',
  STOCK_CRITIQUE = 'STOCK_CRITIQUE',
  MAINTENANCE_PLANIFIEE = 'MAINTENANCE_PLANIFIEE',
  GENERAL = 'GENERAL',
}

/**
 * Libellés français des types de notifications
 */
export const TypeNotificationLabels: Record<TypeNotification, string> = {
  [TypeNotification.INTERVENTION_CREEE]: 'Nouvelle intervention',
  [TypeNotification.INTERVENTION_ASSIGNEE]: 'Intervention assignée',
  [TypeNotification.INTERVENTION_TERMINEE]: 'Intervention terminée',
  [TypeNotification.STOCK_CRITIQUE]: 'Stock critique',
  [TypeNotification.MAINTENANCE_PLANIFIEE]: 'Maintenance planifiée',
  [TypeNotification.GENERAL]: 'Information générale',
};

/**
 * Entité notification
 */
export interface Notification {
  id: string;
  type: TypeNotification;
  titre: string;
  message: string;
  lu: boolean;
  lien?: string;
  createdAt: string;
  userId: string;
}

/**
 * Message WebSocket de notification
 */
export interface NotificationWS {
  type: TypeNotification;
  titre: string;
  message: string;
  lien?: string;
  timestamp: string;
}
