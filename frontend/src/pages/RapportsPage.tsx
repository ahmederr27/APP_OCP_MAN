// Page des rapports et exports PDF / Excel
import { useState } from 'react';
import toast from 'react-hot-toast';
import {
  FileText,
  FileSpreadsheet,
  Download,
  BarChart3,
  TrendingUp,
  AlertTriangle,
  Loader2,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import axiosInstance from '@/api/axios';
import { useAuth } from '@/hooks/useAuth';
import { useKpis } from '@/hooks/useDashboard';
import { downloadBlob, formatPrix } from '@/lib/utils';

// ----- Options de sélection des mois -----
const MOIS_OPTIONS = [
  { valeur: '01', label: 'Janvier' },
  { valeur: '02', label: 'Février' },
  { valeur: '03', label: 'Mars' },
  { valeur: '04', label: 'Avril' },
  { valeur: '05', label: 'Mai' },
  { valeur: '06', label: 'Juin' },
  { valeur: '07', label: 'Juillet' },
  { valeur: '08', label: 'Août' },
  { valeur: '09', label: 'Septembre' },
  { valeur: '10', label: 'Octobre' },
  { valeur: '11', label: 'Novembre' },
  { valeur: '12', label: 'Décembre' },
];

// Années disponibles (3 dernières années)
const anneeActuelle = new Date().getFullYear();
const ANNEES_OPTIONS = [anneeActuelle, anneeActuelle - 1, anneeActuelle - 2];

// ----- Bouton de téléchargement avec état de chargement -----
interface BoutonExportProps {
  label: string;
  description: string;
  icone: React.ReactNode;
  couleurVariant: 'rouge' | 'vert' | 'bleu';
  onExport: () => Promise<void>;
  desactive?: boolean;
}

const BoutonExport: React.FC<BoutonExportProps> = ({
  label,
  description,
  icone,
  couleurVariant,
  onExport,
  desactive = false,
}) => {
  const [enChargement, setEnChargement] = useState(false);

  const classesCouleur = {
    rouge: 'border-red-200 hover:border-red-300 hover:bg-red-50 text-red-700',
    vert: 'border-green-200 hover:border-green-300 hover:bg-green-50 text-green-700',
    bleu: 'border-blue-200 hover:border-blue-300 hover:bg-blue-50 text-blue-700',
  }[couleurVariant];

  const handleClic = async () => {
    setEnChargement(true);
    try {
      await onExport();
    } finally {
      setEnChargement(false);
    }
  };

  return (
    <button
      type="button"
      disabled={enChargement || desactive}
      onClick={handleClic}
      className={`
        flex items-center gap-4 p-4 rounded-xl
        transition-all text-left w-full
        disabled:opacity-60 disabled:cursor-not-allowed
        ${classesCouleur}
      `}
      style={{
        background: 'var(--glass-bg-card)',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        border: '1px solid var(--glass-border)',
        boxShadow: '0 4px 24px rgba(0,0,0,0.07)',
      }}
    >
      <div className="w-12 h-12 rounded-xl border border-current/20 flex items-center justify-center flex-shrink-0 shadow-sm">
        {enChargement ? (
          <Loader2 className="w-6 h-6 animate-spin" />
        ) : (
          icone
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-[var(--text-primary)] text-sm">{label}</p>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">{description}</p>
      </div>
      <Download className="w-4 h-4 flex-shrink-0 text-[var(--text-muted)]" />
    </button>
  );
};

// ----- Page principale -----
const RapportsPage: React.FC = () => {
  const { isDemoMode } = useAuth();
  const { data: kpis, isLoading: kpisChargement } = useKpis();

  // Filtres de période pour les interventions
  const moisActuel = String(new Date().getMonth() + 1).padStart(2, '0');
  const [moisSelectionne, setMoisSelectionne] = useState(moisActuel);
  const [anneeSelectionnee, setAnneeSelectionnee] = useState(String(anneeActuelle));

  // ----- Fonction générique d'export avec téléchargement du blob -----
  const exporter = async (
    endpoint: string,
    nomFichier: string,
    typeMime: string,
  ): Promise<void> => {
    if (isDemoMode) {
      toast('Mode démo — export non disponible (backend requis)', { icon: 'ℹ️', duration: 4000 });
      return;
    }

    try {
      const reponse = await axiosInstance.get(endpoint, {
        responseType: 'blob',
        params:
          endpoint.includes('interventions/export')
            ? { mois: moisSelectionne, annee: anneeSelectionnee }
            : undefined,
      });

      const blob = new Blob([reponse.data as BlobPart], { type: typeMime });
      downloadBlob(blob, nomFichier);
      toast.success(`Export "${nomFichier}" téléchargé avec succès`);
    } catch {
      toast.error('Erreur lors de l\'export. Vérifiez la connexion au backend.');
    }
  };

  // Handlers spécifiques à chaque export
  const exporterInterventionsPdf = () =>
    exporter(
      '/interventions/export/pdf',
      `interventions_${anneeSelectionnee}_${moisSelectionne}.pdf`,
      'application/pdf',
    );

  const exporterInterventionsExcel = () =>
    exporter(
      '/interventions/export/excel',
      `interventions_${anneeSelectionnee}_${moisSelectionne}.xlsx`,
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );

  const exporterStockExcel = () =>
    exporter(
      '/pieces/export/excel',
      `stock_pieces_${anneeSelectionnee}.xlsx`,
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-purple-600 flex items-center justify-center">
          <BarChart3 className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Rapports & Exports</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Générez et téléchargez les rapports au format PDF ou Excel
          </p>
        </div>
      </div>

      {/* Bannière mode démo */}
      {isDemoMode && (
        <div className="flex items-center gap-3 p-3 bg-orange-50 border border-orange-200 rounded-xl text-orange-700 text-sm">
          <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          <span>
            <strong>Mode démo actif</strong> — les exports nécessitent le backend Spring Boot.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Rapports d'interventions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <FileText className="w-5 h-5 text-red-600" />
              Rapports d'interventions
            </CardTitle>
            <CardDescription>
              Exportez les interventions au format PDF ou Excel avec filtres de période.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Filtres de période */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Mois</Label>
                <Select value={moisSelectionne} onValueChange={setMoisSelectionne}>
                  <SelectTrigger>
                    <SelectValue placeholder="Mois" />
                  </SelectTrigger>
                  <SelectContent>
                    {MOIS_OPTIONS.map((m) => (
                      <SelectItem key={m.valeur} value={m.valeur}>
                        {m.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label>Année</Label>
                <Select value={anneeSelectionnee} onValueChange={setAnneeSelectionnee}>
                  <SelectTrigger>
                    <SelectValue placeholder="Année" />
                  </SelectTrigger>
                  <SelectContent>
                    {ANNEES_OPTIONS.map((a) => (
                      <SelectItem key={a} value={String(a)}>
                        {a}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Separator />

            {/* Boutons d'export */}
            <div className="space-y-3">
              <BoutonExport
                label="Exporter en PDF"
                description="Rapport complet avec en-tête OCP, signatures et tableau récapitulatif"
                icone={<FileText className="w-6 h-6 text-red-600" />}
                couleurVariant="rouge"
                onExport={exporterInterventionsPdf}
              />

              <BoutonExport
                label="Exporter en Excel"
                description="Tableau de données brutes pour analyse et filtrage avancé"
                icone={<FileSpreadsheet className="w-6 h-6 text-green-600" />}
                couleurVariant="vert"
                onExport={exporterInterventionsExcel}
              />
            </div>
          </CardContent>
        </Card>

        {/* 2. Rapports de stock */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <FileSpreadsheet className="w-5 h-5 text-green-600" />
              Rapports de stock
            </CardTitle>
            <CardDescription>
              Exportez l'inventaire des pièces de rechange avec les niveaux de stock.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-3 bg-[var(--background)] rounded-lg border border-[var(--border)] text-sm text-[var(--text-secondary)]">
              <p className="font-medium text-[var(--text-primary)] mb-1">Contenu de l'export stock</p>
              <ul className="space-y-1 text-xs text-[var(--text-secondary)]">
                {[
                  'Référence et désignation de chaque pièce',
                  'Quantité en stock et seuil minimum',
                  'Indicateur stock critique (⚠️ si sous seuil)',
                  'Prix unitaire et valeur totale en stock',
                  'Fournisseur associé',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-1.5">
                    <div className="w-1 h-1 rounded-full bg-green-500 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <BoutonExport
              label="Exporter stock en Excel"
              description="Inventaire complet des pièces de rechange avec alertes"
              icone={<FileSpreadsheet className="w-6 h-6 text-green-600" />}
              couleurVariant="vert"
              onExport={exporterStockExcel}
            />
          </CardContent>
        </Card>
      </div>

      {/* 3. Statistiques rapides */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            Statistiques rapides
          </CardTitle>
          <CardDescription>
            Vue synthétique des indicateurs clés de performance (KPIs)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {kpisChargement ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="p-4 border border-[var(--border)] rounded-xl animate-pulse space-y-2">
                  <div className="h-3 bg-[var(--background)] rounded w-3/4" />
                  <div className="h-6 bg-[var(--surface-2)] rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : (
            <>
              {/* Grille des KPIs */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
                {[
                  {
                    label: 'Total interventions',
                    valeur: kpis?.totalInterventions ?? '—',
                    couleur: 'text-blue-700',
                    fond: 'bg-blue-50 border-blue-100',
                  },
                  {
                    label: 'Taux de résolution',
                    valeur: kpis ? `${kpis.tauxResolution.toFixed(1)} %` : '—',
                    couleur: 'text-green-700',
                    fond: 'bg-green-50 border-green-100',
                  },
                  {
                    label: 'MTTR moyen',
                    valeur: kpis ? `${kpis.mttr} h` : '—',
                    couleur: 'text-orange-700',
                    fond: 'bg-orange-50 border-orange-100',
                  },
                  {
                    label: 'Équipements actifs',
                    valeur: kpis?.equipementsActifs ?? '—',
                    couleur: 'text-indigo-700',
                    fond: 'bg-indigo-50 border-indigo-100',
                  },
                  {
                    label: 'Stock critique',
                    valeur: kpis?.piecesStockCritique ?? '—',
                    couleur: 'text-red-700',
                    fond: 'bg-red-50 border-red-100',
                  },
                ].map(({ label, valeur, couleur, fond }) => (
                  <div key={label} className={`p-4 rounded-xl border ${fond}`}>
                    <p className="text-xs text-[var(--text-secondary)] mb-1">{label}</p>
                    <p className={`text-2xl font-bold ${couleur}`}>{valeur}</p>
                  </div>
                ))}
              </div>

              <Separator />

              {/* Tableau récapitulatif */}
              <div className="mt-4">
                <p className="text-sm font-semibold text-[var(--text-secondary)] mb-3">Tableau récapitulatif complet</p>
                <div
                  className="rounded-lg overflow-hidden"
                  style={{
                    background: 'var(--glass-bg-card)',
                    backdropFilter: 'blur(14px)',
                    WebkitBackdropFilter: 'blur(14px)',
                    border: '1px solid var(--glass-border)',
                    boxShadow: '0 4px 24px rgba(0,0,0,0.07)',
                  }}
                >
                  <table className="w-full text-sm">
                    <thead className="bg-[var(--background)]">
                      <tr>
                        <th className="text-left px-4 py-2.5 font-medium text-[var(--text-secondary)]">Indicateur</th>
                        <th className="text-right px-4 py-2.5 font-medium text-[var(--text-secondary)]">Valeur</th>
                        <th className="text-left px-4 py-2.5 font-medium text-[var(--text-secondary)]">Unité</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)]">
                      {[
                        { indicateur: 'Total interventions', valeur: kpis?.totalInterventions, unite: 'interventions' },
                        { indicateur: 'Interventions en cours', valeur: kpis?.interventionsEnCours, unite: 'interventions' },
                        { indicateur: 'Interventions terminées', valeur: kpis?.interventionsTerminees, unite: 'interventions' },
                        { indicateur: 'Interventions en attente', valeur: kpis?.interventionsEnAttente, unite: 'interventions' },
                        { indicateur: 'Taux de résolution', valeur: kpis ? kpis.tauxResolution.toFixed(1) : undefined, unite: '%' },
                        { indicateur: 'MTTR (durée moy. de réparation)', valeur: kpis?.mttr, unite: 'heures' },
                        { indicateur: 'MTTF (durée moy. entre pannes)', valeur: kpis?.mttf, unite: 'heures' },
                        { indicateur: 'Disponibilité équipements', valeur: kpis ? kpis.disponibilite.toFixed(1) : undefined, unite: '%' },
                        { indicateur: 'Total équipements', valeur: kpis?.totalEquipements, unite: 'équipements' },
                        { indicateur: 'Équipements en panne', valeur: kpis?.equipementsEnPanne, unite: 'équipements' },
                        { indicateur: 'Total pièces de rechange', valeur: kpis?.totalPieces, unite: 'références' },
                        { indicateur: 'Pièces en stock critique', valeur: kpis?.piecesStockCritique, unite: 'pièces' },
                        { indicateur: 'Valeur totale du stock', valeur: kpis ? formatPrix(kpis.valeurStockTotal) : undefined, unite: '' },
                      ].map(({ indicateur, valeur, unite }) => (
                        <tr key={indicateur} className="hover:bg-[var(--background)]">
                          <td className="px-4 py-2.5 text-[var(--text-secondary)]">{indicateur}</td>
                          <td className="px-4 py-2.5 text-right font-semibold text-[var(--text-primary)]">
                            {valeur ?? '—'}
                          </td>
                          <td className="px-4 py-2.5 text-[var(--text-secondary)] text-xs">{unite}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default RapportsPage;
