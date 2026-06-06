// Utilitaires partagés dans toute l'application
import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, formatDistance, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { StatutIntervention, PrioriteIntervention } from '@/types/intervention';
import { StatutEquipement } from '@/types/equipement';

/**
 * Fusion des classes Tailwind (helper shadcn/ui)
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Formatage d'une date ISO en format lisible français
 */
export function formatDate(dateStr?: string | null): string {
  if (!dateStr) return '—';
  try {
    return format(parseISO(dateStr), 'dd/MM/yyyy', { locale: fr });
  } catch {
    return '—';
  }
}

/**
 * Formatage d'une date et heure ISO en format lisible
 */
export function formatDateTime(dateStr?: string | null): string {
  if (!dateStr) return '—';
  try {
    return format(parseISO(dateStr), 'dd/MM/yyyy HH:mm', { locale: fr });
  } catch {
    return '—';
  }
}

/**
 * Formatage en durée relative (ex: "il y a 2 heures")
 */
export function formatRelativeTime(dateStr?: string | null): string {
  if (!dateStr) return '—';
  try {
    return formatDistance(parseISO(dateStr), new Date(), {
      addSuffix: true,
      locale: fr,
    });
  } catch {
    return '—';
  }
}

/**
 * Formatage d'une durée en heures et minutes
 */
export function formatDuree(heures?: number | null): string {
  if (heures === null || heures === undefined) return '—';
  const h = Math.floor(heures);
  const m = Math.round((heures - h) * 60);
  if (h === 0) return `${m}min`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}min`;
}

/**
 * Formatage d'un montant en dirhams marocains
 */
export function formatPrix(montant?: number | null): string {
  if (montant === null || montant === undefined) return '—';
  return new Intl.NumberFormat('fr-MA', {
    style: 'currency',
    currency: 'MAD',
    minimumFractionDigits: 2,
  }).format(montant);
}

/**
 * Obtention des classes CSS pour le badge de statut d'intervention
 */
export function getStatutInterventionClasses(statut: StatutIntervention): string {
  const classes: Record<StatutIntervention, string> = {
    [StatutIntervention.EN_ATTENTE]: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    [StatutIntervention.EN_COURS]: 'bg-blue-100 text-blue-800 border-blue-300',
    [StatutIntervention.TERMINE]: 'bg-green-100 text-green-800 border-green-300',
    [StatutIntervention.ANNULE]: 'bg-red-100 text-red-800 border-red-300',
  };
  return classes[statut] ?? 'bg-gray-100 text-gray-800 border-gray-300';
}

/**
 * Obtention des classes CSS pour le badge de priorité
 */
export function getPrioriteClasses(priorite: PrioriteIntervention): string {
  const classes: Record<PrioriteIntervention, string> = {
    [PrioriteIntervention.HAUTE]: 'bg-red-100 text-red-800 border-red-300',
    [PrioriteIntervention.MOYENNE]: 'bg-orange-100 text-orange-800 border-orange-300',
    [PrioriteIntervention.BASSE]: 'bg-green-100 text-green-800 border-green-300',
  };
  return classes[priorite] ?? 'bg-gray-100 text-gray-800 border-gray-300';
}

/**
 * Obtention des classes CSS pour le badge de statut d'équipement
 */
export function getStatutEquipementClasses(statut: StatutEquipement): string {
  const classes: Record<StatutEquipement, string> = {
    [StatutEquipement.ACTIF]: 'bg-green-100 text-green-800 border-green-300',
    [StatutEquipement.EN_PANNE]: 'bg-red-100 text-red-800 border-red-300',
    [StatutEquipement.MAINTENANCE]: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  };
  return classes[statut] ?? 'bg-gray-100 text-gray-800 border-gray-300';
}

/**
 * Couleur hex pour les statuts d'intervention (utilisé dans le calendrier)
 */
export function getStatutInterventionColor(statut: StatutIntervention): string {
  const colors: Record<StatutIntervention, string> = {
    [StatutIntervention.EN_ATTENTE]: '#F59E0B',
    [StatutIntervention.EN_COURS]: '#3B82F6',
    [StatutIntervention.TERMINE]: '#10B981',
    [StatutIntervention.ANNULE]: '#EF4444',
  };
  return colors[statut] ?? '#6B7280';
}

/**
 * Troncature d'un texte avec ellipsis
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return `${text.substring(0, maxLength)}...`;
}

/**
 * Génération des initiales à partir d'un nom et prénom
 */
export function getInitiales(prenom: string, nom: string): string {
  return `${prenom.charAt(0)}${nom.charAt(0)}`.toUpperCase();
}

/**
 * Déclenchement du téléchargement d'un fichier Blob
 */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Vérification si un stock est critique
 */
export function isStockCritique(quantite: number, seuilMinimum: number): boolean {
  return quantite <= seuilMinimum;
}

/**
 * Exécute un appel API et retourne les données mock si le backend est inaccessible.
 * Bascule en mode démo sur toute erreur 5xx, réseau, ou proxy Vite (500/502/503).
 */
export async function withMockFallback<T>(
  apiFn: () => Promise<T>,
  mockData: T,
): Promise<T> {
  try {
    return await apiFn();
  } catch (error: unknown) {
    const status = (error as { response?: { status?: number } }).response?.status;
    // Fallback si : pas de réponse (réseau), ou erreur 5xx (backend off / proxy Vite)
    const shouldFallback = !status || status >= 500;
    if (shouldFallback) {
      return mockData;
    }
    throw error;
  }
}
