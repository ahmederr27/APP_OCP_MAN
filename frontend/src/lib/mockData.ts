// Données de démonstration pour le mode sans backend
import { Role } from '@/types/auth';
import { StatutEquipement } from '@/types/equipement';
import { StatutIntervention, PrioriteIntervention } from '@/types/intervention';
import type { User, LoginResponse } from '@/types/auth';
import type { Intervention } from '@/types/intervention';
import type { Equipement } from '@/types/equipement';
import type { PieceRechange } from '@/types/stock';
import type { KpiDto, GraphiqueDto } from '@/types/dashboard';

// Utilisateurs de démonstration
export const MOCK_USERS: Record<string, { user: User; password: string }> = {
  'admin@ocp.ma': {
    password: 'Admin123!',
    user: { id: '1', nom: 'Alami', prenom: 'Mohammed', email: 'admin@ocp.ma', role: Role.ADMIN, telephone: '+212524000001', actif: true, createdAt: '2026-05-01T08:00:00', updatedAt: '2026-05-01T08:00:00' },
  },
  'responsable@ocp.ma': {
    password: 'Admin123!',
    user: { id: '2', nom: 'Benali', prenom: 'Fatima', email: 'responsable@ocp.ma', role: Role.RESPONSABLE, telephone: '+212524000002', actif: true, createdAt: '2026-05-01T08:00:00', updatedAt: '2026-05-01T08:00:00' },
  },
  'ingenieur@ocp.ma': {
    password: 'Admin123!',
    user: { id: '3', nom: 'Ziani', prenom: 'Karim', email: 'ingenieur@ocp.ma', role: Role.INGENIEUR, telephone: '+212524000003', actif: true, createdAt: '2026-05-01T08:00:00', updatedAt: '2026-05-01T08:00:00' },
  },
  'technicien@ocp.ma': {
    password: 'Admin123!',
    user: { id: '4', nom: 'Rami', prenom: 'Youssef', email: 'technicien@ocp.ma', role: Role.TECHNICIEN, telephone: '+212524000004', actif: true, createdAt: '2026-05-01T08:00:00', updatedAt: '2026-05-01T08:00:00' },
  },
};

// Génère une réponse de login factice
export const mockLogin = (email: string, password: string): LoginResponse => {
  const entry = MOCK_USERS[email];
  if (!entry || entry.password !== password) {
    throw new Error('Email ou mot de passe incorrect');
  }
  return {
    accessToken: 'mock-token-' + Date.now(),
    refreshToken: 'mock-refresh-' + Date.now(),
    tokenType: 'Bearer',
    expiresIn: 86400000,
    user: entry.user,
  };
};

// Équipements de démonstration
export const MOCK_EQUIPEMENTS: Equipement[] = [
  { id: '1',  nom: 'Convoyeur à bande CB-01', reference: 'CB-01', categorie: 'Convoyeur',     localisation: 'Zone A - Laverie',  statut: StatutEquipement.EN_PANNE,    marque: 'METSO',    modele: 'CB-800',       dateInstallation: '2020-03-15', qrCode: 'OCP-GMAO-CB-01', createdAt: '2020-03-15T00:00:00', updatedAt: '2026-06-04T08:00:00' },
  { id: '2',  nom: 'Convoyeur à bande CB-02', reference: 'CB-02', categorie: 'Convoyeur',     localisation: 'Zone A - Laverie',  statut: StatutEquipement.ACTIF,       marque: 'METSO',    modele: 'CB-800',       dateInstallation: '2020-03-15', qrCode: 'OCP-GMAO-CB-02', createdAt: '2020-03-15T00:00:00', updatedAt: '2026-06-01T00:00:00' },
  { id: '3',  nom: 'Convoyeur à bande CB-03', reference: 'CB-03', categorie: 'Convoyeur',     localisation: 'Zone B - Séchage',  statut: StatutEquipement.ACTIF,       marque: 'METSO',    modele: 'CB-800',       dateInstallation: '2020-04-10', qrCode: 'OCP-GMAO-CB-03', createdAt: '2020-04-10T00:00:00', updatedAt: '2026-06-01T00:00:00' },
  { id: '4',  nom: 'Convoyeur à bande CB-04', reference: 'CB-04', categorie: 'Convoyeur',     localisation: 'Zone B - Séchage',  statut: StatutEquipement.MAINTENANCE, marque: 'METSO',    modele: 'CB-600',       dateInstallation: '2021-01-20', qrCode: 'OCP-GMAO-CB-04', createdAt: '2021-01-20T00:00:00', updatedAt: '2026-06-02T00:00:00' },
  { id: '5',  nom: 'Convoyeur à bande CB-05', reference: 'CB-05', categorie: 'Convoyeur',     localisation: 'Zone C - Stockage', statut: StatutEquipement.ACTIF,       marque: 'METSO',    modele: 'CB-600',       dateInstallation: '2021-01-20', qrCode: 'OCP-GMAO-CB-05', createdAt: '2021-01-20T00:00:00', updatedAt: '2026-06-01T00:00:00' },
  { id: '6',  nom: 'Pompe centrifuge PC-01',  reference: 'PC-01', categorie: 'Pompe centrifuge', localisation: 'Salle des pompes', statut: StatutEquipement.ACTIF,    marque: 'GRUNDFOS', modele: 'NK-100',       dateInstallation: '2019-06-01', qrCode: 'OCP-GMAO-PC-01', createdAt: '2019-06-01T00:00:00', updatedAt: '2026-06-01T00:00:00' },
  { id: '7',  nom: 'Pompe centrifuge PC-02',  reference: 'PC-02', categorie: 'Pompe centrifuge', localisation: 'Salle des pompes', statut: StatutEquipement.ACTIF,    marque: 'GRUNDFOS', modele: 'NK-100',       dateInstallation: '2019-06-01', qrCode: 'OCP-GMAO-PC-02', createdAt: '2019-06-01T00:00:00', updatedAt: '2026-06-02T13:00:00' },
  { id: '8',  nom: 'Pompe centrifuge PC-03',  reference: 'PC-03', categorie: 'Pompe centrifuge', localisation: 'Salle des pompes', statut: StatutEquipement.EN_PANNE, marque: 'KSB',      modele: 'Etanorm-125', dateInstallation: '2020-09-15', qrCode: 'OCP-GMAO-PC-03', createdAt: '2020-09-15T00:00:00', updatedAt: '2026-06-03T00:00:00' },
  { id: '9',  nom: 'Crible vibrant CV-01',    reference: 'CV-01', categorie: 'Crible vibrant', localisation: 'Zone Criblage',    statut: StatutEquipement.ACTIF,       marque: 'SCHENCK',  modele: 'VibraFluid',   dateInstallation: '2018-11-10', qrCode: 'OCP-GMAO-CV-01', createdAt: '2018-11-10T00:00:00', updatedAt: '2026-06-01T00:00:00' },
  { id: '10', nom: 'Crible vibrant CV-02',    reference: 'CV-02', categorie: 'Crible vibrant', localisation: 'Zone Criblage',    statut: StatutEquipement.ACTIF,       marque: 'SCHENCK',  modele: 'VibraFluid',   dateInstallation: '2018-11-10', qrCode: 'OCP-GMAO-CV-02', createdAt: '2018-11-10T00:00:00', updatedAt: '2026-06-01T00:00:00' },
  { id: '11', nom: 'Hydrocyclone HC-01',      reference: 'HC-01', categorie: 'Hydrocyclone',   localisation: 'Zone Flottation',  statut: StatutEquipement.ACTIF,       marque: 'CAVEX',    modele: 'HC-500',       dateInstallation: '2021-03-20', qrCode: 'OCP-GMAO-HC-01', createdAt: '2021-03-20T00:00:00', updatedAt: '2026-06-01T00:00:00' },
  { id: '12', nom: 'Hydrocyclone HC-02',      reference: 'HC-02', categorie: 'Hydrocyclone',   localisation: 'Zone Flottation',  statut: StatutEquipement.MAINTENANCE, marque: 'CAVEX',    modele: 'HC-500',       dateInstallation: '2021-03-20', qrCode: 'OCP-GMAO-HC-02', createdAt: '2021-03-20T00:00:00', updatedAt: '2026-06-04T00:00:00' },
  { id: '13', nom: 'Filtre presse FP-01',     reference: 'FP-01', categorie: 'Filtre presse',  localisation: 'Zone Filtration',  statut: StatutEquipement.ACTIF,       marque: 'LAROX',    modele: 'PF-60',        dateInstallation: '2022-01-15', qrCode: 'OCP-GMAO-FP-01', createdAt: '2022-01-15T00:00:00', updatedAt: '2026-06-01T00:00:00' },
  { id: '14', nom: 'Agitateur AG-02',         reference: 'AG-02', categorie: 'Agitateur',      localisation: 'Zone Réacteurs',   statut: StatutEquipement.EN_PANNE,    marque: 'OUTOTEC',  modele: 'AG-3000',      dateInstallation: '2020-07-01', qrCode: 'OCP-GMAO-AG-02', createdAt: '2020-07-01T00:00:00', updatedAt: '2026-06-04T10:00:00' },
  { id: '15', nom: 'Agitateur AG-03',         reference: 'AG-03', categorie: 'Agitateur',      localisation: 'Zone Réacteurs',   statut: StatutEquipement.ACTIF,       marque: 'OUTOTEC',  modele: 'AG-3000',      dateInstallation: '2020-07-01', qrCode: 'OCP-GMAO-AG-03', createdAt: '2020-07-01T00:00:00', updatedAt: '2026-06-01T00:00:00' },
];

const TECH: User = MOCK_USERS['technicien@ocp.ma'].user;
const ING: User  = MOCK_USERS['ingenieur@ocp.ma'].user;

// Interventions de démonstration
export const MOCK_INTERVENTIONS: Intervention[] = [
  {
    id: '1',
    titre: 'Remplacement roulement convoyeur CB-01',
    description: 'Roulement SKF 6205 défectueux, vibrations anormales détectées',
    statut: StatutIntervention.EN_COURS,
    priorite: PrioriteIntervention.HAUTE,
    equipement: MOCK_EQUIPEMENTS[0],
    technicien: TECH,
    ingenieur: ING,
    dateDebut: '2026-06-04T08:00:00',
    dureeEstimee: 4,
    createdAt: '2026-06-04T07:30:00',
    updatedAt: '2026-06-04T08:00:00',
  },
  {
    id: '2',
    titre: 'Maintenance préventive pompe PC-02',
    description: 'Vidange, contrôle garnitures mécaniques et alignement',
    statut: StatutIntervention.TERMINE,
    priorite: PrioriteIntervention.MOYENNE,
    equipement: MOCK_EQUIPEMENTS[6],
    technicien: TECH,
    ingenieur: ING,
    dateDebut: '2026-06-02T09:00:00',
    dateFin: '2026-06-02T13:00:00',
    dureeEstimee: 3,
    rapport: 'Maintenance effectuée avec succès. Garnitures remplacées.',
    createdAt: '2026-06-01T14:00:00',
    updatedAt: '2026-06-02T13:00:00',
  },
  {
    id: '3',
    titre: 'Inspection cribles vibrants CV-01',
    description: 'Contrôle tension ressorts et état des tamis',
    statut: StatutIntervention.EN_ATTENTE,
    priorite: PrioriteIntervention.BASSE,
    equipement: MOCK_EQUIPEMENTS[8],
    ingenieur: ING,
    dateDebut: '2026-06-06T08:00:00',
    dureeEstimee: 2,
    createdAt: '2026-06-03T10:00:00',
    updatedAt: '2026-06-03T10:00:00',
  },
  {
    id: '4',
    titre: 'Remplacement courroies agitateur AG-02',
    description: 'Courroies trapézoïdales usées, claquement lors du démarrage',
    statut: StatutIntervention.EN_COURS,
    priorite: PrioriteIntervention.HAUTE,
    equipement: MOCK_EQUIPEMENTS[13],
    technicien: TECH,
    ingenieur: ING,
    dateDebut: '2026-06-04T10:00:00',
    dureeEstimee: 3,
    createdAt: '2026-06-04T09:00:00',
    updatedAt: '2026-06-04T10:00:00',
  },
  {
    id: '5',
    titre: 'Nettoyage filtre presse FP-01',
    description: 'Nettoyage des toiles filtrantes et vérification des plateaux',
    statut: StatutIntervention.ANNULE,
    priorite: PrioriteIntervention.BASSE,
    equipement: MOCK_EQUIPEMENTS[12],
    ingenieur: ING,
    dateDebut: '2026-06-01T08:00:00',
    dureeEstimee: 5,
    rapport: 'Annulé — reporté au mois de juillet',
    createdAt: '2026-05-28T11:00:00',
    updatedAt: '2026-06-01T07:00:00',
  },
];

// Pièces de rechange de démonstration
export const MOCK_PIECES: PieceRechange[] = [
  { id: '1', reference: 'SKF-6205', designation: 'Roulement à billes SKF 6205', categorie: 'Roulement',           quantiteStock: 8,  seuilMinimum: 5,  unite: 'pce', prixUnitaire: 45,   fournisseur: { id: '1', nom: 'SKF Maroc',    contact: 'Ali Hassan',  email: 'ali@skf.ma',    telephone: '0522001100', adresse: 'Casablanca', pays: 'Maroc', createdAt: '2026-01-01T00:00:00', updatedAt: '2026-01-01T00:00:00' }, createdAt: '2026-01-01T00:00:00', updatedAt: '2026-06-04T00:00:00' },
  { id: '2', reference: 'SKF-6206', designation: 'Roulement à billes SKF 6206', categorie: 'Roulement',           quantiteStock: 3,  seuilMinimum: 5,  unite: 'pce', prixUnitaire: 52,   fournisseur: { id: '1', nom: 'SKF Maroc',    contact: 'Ali Hassan',  email: 'ali@skf.ma',    telephone: '0522001100', adresse: 'Casablanca', pays: 'Maroc', createdAt: '2026-01-01T00:00:00', updatedAt: '2026-01-01T00:00:00' }, createdAt: '2026-01-01T00:00:00', updatedAt: '2026-06-04T00:00:00', stockCritique: true },
  { id: '3', reference: 'SKF-6207', designation: 'Roulement à billes SKF 6207', categorie: 'Roulement',           quantiteStock: 6,  seuilMinimum: 5,  unite: 'pce', prixUnitaire: 58,   fournisseur: { id: '1', nom: 'SKF Maroc',    contact: 'Ali Hassan',  email: 'ali@skf.ma',    telephone: '0522001100', adresse: 'Casablanca', pays: 'Maroc', createdAt: '2026-01-01T00:00:00', updatedAt: '2026-01-01T00:00:00' }, createdAt: '2026-01-01T00:00:00', updatedAt: '2026-06-04T00:00:00' },
  { id: '4', reference: 'SKF-6208', designation: 'Roulement à billes SKF 6208', categorie: 'Roulement',           quantiteStock: 2,  seuilMinimum: 5,  unite: 'pce', prixUnitaire: 65,   fournisseur: { id: '1', nom: 'SKF Maroc',    contact: 'Ali Hassan',  email: 'ali@skf.ma',    telephone: '0522001100', adresse: 'Casablanca', pays: 'Maroc', createdAt: '2026-01-01T00:00:00', updatedAt: '2026-01-01T00:00:00' }, createdAt: '2026-01-01T00:00:00', updatedAt: '2026-06-04T00:00:00', stockCritique: true },
  { id: '5', reference: 'JE-50x70', designation: "Joint d'étanchéité 50x70x10",   categorie: 'Joint',               quantiteStock: 12, seuilMinimum: 8,  unite: 'pce', prixUnitaire: 18.5, fournisseur: { id: '2', nom: 'Simrit Maroc', contact: 'Sara Idrissi',email: 'sara@simrit.ma',telephone: '0522002200', adresse: 'Casablanca', pays: 'Maroc', createdAt: '2026-01-01T00:00:00', updatedAt: '2026-01-01T00:00:00' }, createdAt: '2026-01-01T00:00:00', updatedAt: '2026-06-04T00:00:00' },
  { id: '6', reference: 'CT-B120',  designation: 'Courroie trapézoïdale B120',    categorie: 'Courroie',            quantiteStock: 4,  seuilMinimum: 6,  unite: 'pce', prixUnitaire: 32,   fournisseur: { id: '3', nom: 'Gates Maroc',  contact: 'Omar Tahir',  email: 'omar@gates.ma', telephone: '0522003300', adresse: 'Casablanca', pays: 'Maroc', createdAt: '2026-01-01T00:00:00', updatedAt: '2026-01-01T00:00:00' }, createdAt: '2026-01-01T00:00:00', updatedAt: '2026-06-04T00:00:00', stockCritique: true },
  { id: '7', reference: 'FH-10µ',   designation: 'Filtre hydraulique 10 microns', categorie: 'Filtre',              quantiteStock: 7,  seuilMinimum: 4,  unite: 'pce', prixUnitaire: 125,  fournisseur: { id: '4', nom: 'Parker Maroc', contact: 'Nadia Hajji', email: 'nadia@parker.ma',telephone: '0522004400', adresse: 'Casablanca', pays: 'Maroc', createdAt: '2026-01-01T00:00:00', updatedAt: '2026-01-01T00:00:00' }, createdAt: '2026-01-01T00:00:00', updatedAt: '2026-06-04T00:00:00' },
  { id: '8', reference: 'GM-50',    designation: 'Garniture mécanique DN50',      categorie: 'Garniture mécanique', quantiteStock: 1,  seuilMinimum: 3,  unite: 'pce', prixUnitaire: 380,  fournisseur: { id: '2', nom: 'Simrit Maroc', contact: 'Sara Idrissi',email: 'sara@simrit.ma',telephone: '0522002200', adresse: 'Casablanca', pays: 'Maroc', createdAt: '2026-01-01T00:00:00', updatedAt: '2026-01-01T00:00:00' }, createdAt: '2026-01-01T00:00:00', updatedAt: '2026-06-04T00:00:00', stockCritique: true },
  { id: '9', reference: 'TB-8x8',   designation: 'Tôle de blindage 8x8mm acier',  categorie: 'Tôle de blindage',    quantiteStock: 15, seuilMinimum: 6,  unite: 'pce', prixUnitaire: 220,  fournisseur: { id: '4', nom: 'Parker Maroc', contact: 'Nadia Hajji', email: 'nadia@parker.ma',telephone: '0522004400', adresse: 'Casablanca', pays: 'Maroc', createdAt: '2026-01-01T00:00:00', updatedAt: '2026-01-01T00:00:00' }, createdAt: '2026-01-01T00:00:00', updatedAt: '2026-06-04T00:00:00' },
];

// KPIs de démonstration
export const MOCK_KPIS: KpiDto = {
  totalInterventions: 47,
  interventionsEnCours: 2,
  interventionsTerminees: 38,
  interventionsEnAttente: 5,
  tauxResolution: 80.9,
  totalEquipements: 15,
  equipementsActifs: 11,
  equipementsEnPanne: 3,
  equipementsMaintenance: 2,
  totalPieces: 9,
  piecesStockCritique: 4,
  valeurStockTotal: 12450.5,
  mttr: 3.8,
  mttf: 312,
  disponibilite: 79.3,
};

// Graphiques de démonstration
export const MOCK_GRAPHIQUES: GraphiqueDto = {
  interventionsParMois: [
    { mois: 'Jan', valeur: 8 },
    { mois: 'Fév', valeur: 12 },
    { mois: 'Mar', valeur: 7 },
    { mois: 'Avr', valeur: 15 },
    { mois: 'Mai', valeur: 10 },
    { mois: 'Jun', valeur: 8 },
  ],
  interventionsParStatut: [
    { statut: 'EN_ATTENTE', label: 'En attente', count: 5,  couleur: '#F59E0B' },
    { statut: 'EN_COURS',   label: 'En cours',   count: 2,  couleur: '#3B82F6' },
    { statut: 'TERMINE',    label: 'Terminé',    count: 38, couleur: '#10B981' },
    { statut: 'ANNULE',     label: 'Annulé',     count: 2,  couleur: '#EF4444' },
  ],
  interventionsParPriorite: [
    { priorite: 'HAUTE',   label: 'Haute',   count: 12, couleur: '#EF4444' },
    { priorite: 'MOYENNE', label: 'Moyenne', count: 22, couleur: '#F59E0B' },
    { priorite: 'BASSE',   label: 'Basse',   count: 13, couleur: '#10B981' },
  ],
  topEquipementsPannes: [
    { equipementId: '1',  nom: 'Convoyeur CB-01', reference: 'CB-01', nbPannes: 8,  dureeTotal: 32 },
    { equipementId: '8',  nom: 'Pompe PC-03',     reference: 'PC-03', nbPannes: 6,  dureeTotal: 24 },
    { equipementId: '14', nom: 'Agitateur AG-02', reference: 'AG-02', nbPannes: 5,  dureeTotal: 18 },
    { equipementId: '4',  nom: 'Convoyeur CB-04', reference: 'CB-04', nbPannes: 4,  dureeTotal: 14 },
    { equipementId: '12', nom: 'Hydrocyclone HC-02', reference: 'HC-02', nbPannes: 3, dureeTotal: 10 },
  ],
  evolutionStockCritique: [
    { mois: 'Jan', valeur: 2 },
    { mois: 'Fév', valeur: 3 },
    { mois: 'Mar', valeur: 1 },
    { mois: 'Avr', valeur: 4 },
    { mois: 'Mai', valeur: 3 },
    { mois: 'Jun', valeur: 4 },
  ],
};
