// Page du tableau de bord avec KPIs et graphiques — design refonte
import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts';
import {
  Wrench,
  CheckCircle,
  Clock,
  AlertTriangle,
  Activity,
  Package,
  TrendingUp,
  TrendingDown,
  Factory,
  Loader2,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useKpis, useGraphiques } from '@/hooks/useDashboard';
import { formatDuree } from '@/lib/utils';

// Couleurs pour les graphiques
const COULEURS_STATUTS = ['#F59E0B', '#3B82F6', '#10B981', '#EF4444'];
const COULEURS_PRIORITES = ['#EF4444', '#F97316', '#22C55E'];

// Props du composant KPI Card
interface KpiCardProps {
  titre: string;
  valeur: string | number;
  sousTitre?: string;
  icon: React.ComponentType<{ className?: string }>;
  couleurFond: string;
  couleurTexte: string;
  tendance?: 'hausse' | 'baisse' | 'stable';
}

/**
 * Carte KPI avec hover scale et transitions douces
 */
const KpiCard: React.FC<KpiCardProps> = ({
  titre,
  valeur,
  sousTitre,
  icon: Icon,
  couleurFond,
  couleurTexte,
  tendance,
}) => (
  <Card
    className="relative overflow-hidden transition-all duration-200 cursor-default hover:scale-[1.03] hover:shadow-md"
    style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
  >
    <CardContent className="p-6">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate" style={{ color: 'var(--text-secondary)' }}>
            {titre}
          </p>
          <p
            className="mt-1.5 text-3xl font-bold tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            {valeur}
          </p>
          {sousTitre && (
            <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
              {sousTitre}
            </p>
          )}
        </div>
        {/* Icône colorée — utiliser wrapper div pour la couleur */}
        <div
          className="flex h-12 w-12 items-center justify-center rounded-2xl flex-shrink-0 ml-3"
          style={{ backgroundColor: couleurFond, color: couleurTexte }}
        >
          <Icon className="h-6 w-6" />
        </div>
      </div>

      {/* Indicateur de tendance */}
      {tendance && tendance !== 'stable' && (
        <div className="mt-3 flex items-center gap-1.5">
          {tendance === 'hausse' ? (
            <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
          ) : (
            <TrendingDown className="h-3.5 w-3.5 text-red-500" />
          )}
          <span
            className={`text-xs font-medium ${
              tendance === 'hausse' ? 'text-emerald-600' : 'text-red-600'
            }`}
          >
            {tendance === 'hausse' ? 'En hausse' : 'En baisse'} ce mois
          </span>
        </div>
      )}
    </CardContent>

    {/* Barre colorée en bas de la carte */}
    <div
      className="absolute bottom-0 left-0 h-0.5 w-full"
      style={{ backgroundColor: couleurTexte, opacity: 0.4 }}
    />
  </Card>
);

// Squelette de chargement
const LoadingSkeleton: React.FC = () => (
  <div className="flex items-center justify-center h-64">
    <div className="flex flex-col items-center gap-3">
      <Loader2 className="h-8 w-8 animate-spin" style={{ color: 'var(--ocp-green)' }} />
      <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
        Chargement du tableau de bord...
      </p>
    </div>
  </div>
);

const DashboardPage: React.FC = () => {
  const { data: kpis, isLoading: kpisLoading } = useKpis();
  const { data: graphiques, isLoading: graphiquesLoading } = useGraphiques();

  // Données de démonstration si l'API n'est pas disponible
  const kpisDemoData = useMemo(() => ({
    totalInterventions: 127,
    interventionsEnCours: 8,
    interventionsTerminees: 103,
    interventionsEnAttente: 16,
    tauxResolution: 81.1,
    totalEquipements: 23,
    equipementsActifs: 19,
    equipementsEnPanne: 2,
    equipementsMaintenance: 2,
    totalPieces: 148,
    piecesStockCritique: 5,
    valeurStockTotal: 285000,
    mttr: 4.2,
    mttf: 312,
    disponibilite: 94.5,
  }), []);

  const kpisData = kpis ?? kpisDemoData;

  // Données graphiques de démonstration
  const graphiquesDemoData = useMemo(() => ({
    interventionsParMois: [
      { mois: 'Jan', valeur: 12 },
      { mois: 'Fév', valeur: 9 },
      { mois: 'Mar', valeur: 15 },
      { mois: 'Avr', valeur: 11 },
      { mois: 'Mai', valeur: 18 },
      { mois: 'Jun', valeur: 14 },
    ],
    interventionsParStatut: [
      { statut: 'EN_ATTENTE', label: 'En attente', count: 16, couleur: '#F59E0B' },
      { statut: 'EN_COURS', label: 'En cours', count: 8, couleur: '#3B82F6' },
      { statut: 'TERMINE', label: 'Terminé', count: 103, couleur: '#10B981' },
      { statut: 'ANNULE', label: 'Annulé', count: 4, couleur: '#EF4444' },
    ],
    interventionsParPriorite: [
      { priorite: 'HAUTE', label: 'Haute', count: 28, couleur: '#EF4444' },
      { priorite: 'MOYENNE', label: 'Moyenne', count: 65, couleur: '#F97316' },
      { priorite: 'BASSE', label: 'Basse', count: 34, couleur: '#22C55E' },
    ],
    topEquipementsPannes: [
      { equipementId: '1', nom: 'Pompe PC-01', reference: 'PC-01', nbPannes: 8, dureeTotal: 32 },
      { equipementId: '2', nom: 'Convoyeur CB-03', reference: 'CB-03', nbPannes: 6, dureeTotal: 24 },
      { equipementId: '3', nom: 'Crible CV-02', reference: 'CV-02', nbPannes: 5, dureeTotal: 18 },
      { equipementId: '4', nom: 'Agitateur AG-01', reference: 'AG-01', nbPannes: 4, dureeTotal: 15 },
    ],
    evolutionStockCritique: [
      { mois: 'Jan', valeur: 8 },
      { mois: 'Fév', valeur: 6 },
      { mois: 'Mar', valeur: 9 },
      { mois: 'Avr', valeur: 7 },
      { mois: 'Mai', valeur: 5 },
      { mois: 'Jun', valeur: 5 },
    ],
  }), []);

  const graphiquesData = graphiques ?? graphiquesDemoData;

  if (kpisLoading || graphiquesLoading) {
    return <LoadingSkeleton />;
  }

  return (
    <div className="space-y-6">
      {/* ══════════════════════════════════
          En-tête de la page
          ══════════════════════════════════ */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Tableau de bord
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
            Vue d'ensemble des opérations de maintenance — Laverie de Benguerir
          </p>
        </div>
        <Badge
          variant="secondary"
          className="text-xs gap-1.5 px-3 py-1"
          style={{
            backgroundColor: 'var(--ocp-green-light)',
            color: 'var(--ocp-green)',
            border: 'none',
          }}
        >
          <Activity className="h-3 w-3" />
          Temps réel
        </Badge>
      </div>

      {/* ══════════════════════════════════
          Grille des KPIs principaux
          ══════════════════════════════════ */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          titre="Interventions totales"
          valeur={kpisData.totalInterventions}
          sousTitre="Toutes périodes confondues"
          icon={Wrench}
          couleurFond="rgba(59,130,246,0.12)"
          couleurTexte="#3B82F6"
          tendance="hausse"
        />
        <KpiCard
          titre="En cours"
          valeur={kpisData.interventionsEnCours}
          sousTitre={`${kpisData.interventionsEnAttente} en attente`}
          icon={Clock}
          couleurFond="rgba(245,158,11,0.12)"
          couleurTexte="#F59E0B"
        />
        <KpiCard
          titre="Taux de résolution"
          valeur={`${(kpisData.tauxResolution ?? 0).toFixed(1)}%`}
          sousTitre={`${kpisData.interventionsTerminees} terminées`}
          icon={CheckCircle}
          couleurFond="rgba(16,185,129,0.12)"
          couleurTexte="#10B981"
          tendance="hausse"
        />
        <KpiCard
          titre="Stock critique"
          valeur={kpisData.piecesStockCritique}
          sousTitre={`Sur ${kpisData.totalPieces} références`}
          icon={AlertTriangle}
          couleurFond={kpisData.piecesStockCritique > 0 ? 'rgba(239,68,68,0.12)' : 'rgba(107,114,128,0.12)'}
          couleurTexte={kpisData.piecesStockCritique > 0 ? '#EF4444' : '#6B7280'}
          tendance={kpisData.piecesStockCritique > 3 ? 'baisse' : undefined}
        />
      </div>

      {/* ══════════════════════════════════
          KPIs secondaires (métriques avancées)
          ══════════════════════════════════ */}
      <div className="grid gap-4 sm:grid-cols-3">
        {/* Disponibilité */}
        <Card
          className="transition-all duration-200 hover:shadow-md hover:scale-[1.02]"
          style={{
            background: 'linear-gradient(135deg, rgba(16,185,129,0.08) 0%, rgba(5,150,105,0.12) 100%)',
            borderColor: 'rgba(16,185,129,0.25)',
          }}
        >
          <CardContent className="p-5">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15">
                <Factory className="h-6 w-6 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs font-semibold text-emerald-600">Disponibilité</p>
                <p className="text-2xl font-bold text-emerald-700">
                  {(kpisData.disponibilite ?? 0).toFixed(1)}%
                </p>
                <p className="text-xs text-emerald-500/80">Équipements opérationnels</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* MTTR */}
        <Card
          className="transition-all duration-200 hover:shadow-md hover:scale-[1.02]"
          style={{
            background: 'linear-gradient(135deg, rgba(59,130,246,0.08) 0%, rgba(37,99,235,0.12) 100%)',
            borderColor: 'rgba(59,130,246,0.25)',
          }}
        >
          <CardContent className="p-5">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/15">
                <Activity className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-xs font-semibold text-blue-600">MTTR</p>
                <p className="text-2xl font-bold text-blue-700">
                  {formatDuree(kpisData.mttr)}
                </p>
                <p className="text-xs text-blue-500/80">Temps moyen de réparation</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Valeur du stock */}
        <Card
          className="transition-all duration-200 hover:shadow-md hover:scale-[1.02]"
          style={{
            background: 'linear-gradient(135deg, rgba(139,92,246,0.08) 0%, rgba(109,40,217,0.12) 100%)',
            borderColor: 'rgba(139,92,246,0.25)',
          }}
        >
          <CardContent className="p-5">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/15">
                <Package className="h-6 w-6 text-violet-600" />
              </div>
              <div>
                <p className="text-xs font-semibold text-violet-600">Valeur du stock</p>
                <p className="text-2xl font-bold text-violet-700">
                  {new Intl.NumberFormat('fr-MA', {
                    style: 'currency',
                    currency: 'MAD',
                    maximumFractionDigits: 0,
                  }).format(kpisData.valeurStockTotal)}
                </p>
                <p className="text-xs text-violet-500/80">{kpisData.totalPieces} références en stock</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ══════════════════════════════════
          Graphiques
          ══════════════════════════════════ */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Graphique en barres : interventions par mois */}
        <Card style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
          <CardHeader>
            <CardTitle
              className="text-base font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              Interventions par mois
            </CardTitle>
            <CardDescription style={{ color: 'var(--text-muted)' }}>
              Évolution sur les 6 derniers mois
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={graphiquesData.interventionsParMois}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis
                  dataKey="mois"
                  tick={{ fontSize: 12, fill: 'var(--text-muted)' }}
                  axisLine={{ stroke: 'var(--border)' }}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: 'var(--text-muted)' }}
                  axisLine={{ stroke: 'var(--border)' }}
                />
                <Tooltip
                  contentStyle={{
                    fontSize: 12,
                    borderRadius: 8,
                    backgroundColor: 'var(--surface)',
                    border: '1px solid var(--border)',
                    color: 'var(--text-primary)',
                  }}
                  formatter={(value: number) => [value, 'Interventions']}
                />
                <Bar dataKey="valeur" fill="#00843D" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Graphique en camembert : répartition par statut */}
        <Card style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
          <CardHeader>
            <CardTitle
              className="text-base font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              Répartition par statut
            </CardTitle>
            <CardDescription style={{ color: 'var(--text-muted)' }}>
              Distribution actuelle des interventions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={graphiquesData.interventionsParStatut}
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  dataKey="count"
                  nameKey="label"
                  label={({ label, percent }) =>
                    percent > 0.05 ? `${label} (${(percent * 100).toFixed(0)}%)` : ''
                  }
                  labelLine={false}
                >
                  {graphiquesData.interventionsParStatut.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.couleur ?? COULEURS_STATUTS[index % COULEURS_STATUTS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    fontSize: 12,
                    borderRadius: 8,
                    backgroundColor: 'var(--surface)',
                    border: '1px solid var(--border)',
                    color: 'var(--text-primary)',
                  }}
                  formatter={(value: number) => [value, 'Interventions']}
                />
                <Legend iconType="circle" iconSize={10} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Graphique en barres horizontales : par priorité */}
        <Card style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
          <CardHeader>
            <CardTitle
              className="text-base font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              Interventions par priorité
            </CardTitle>
            <CardDescription style={{ color: 'var(--text-muted)' }}>
              Distribution selon le niveau de priorité
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart
                data={graphiquesData.interventionsParPriorite}
                layout="vertical"
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis
                  type="number"
                  tick={{ fontSize: 12, fill: 'var(--text-muted)' }}
                  axisLine={{ stroke: 'var(--border)' }}
                />
                <YAxis
                  dataKey="label"
                  type="category"
                  tick={{ fontSize: 12, fill: 'var(--text-muted)' }}
                  axisLine={{ stroke: 'var(--border)' }}
                  width={60}
                />
                <Tooltip
                  contentStyle={{
                    fontSize: 12,
                    borderRadius: 8,
                    backgroundColor: 'var(--surface)',
                    border: '1px solid var(--border)',
                    color: 'var(--text-primary)',
                  }}
                  formatter={(value: number) => [value, 'Interventions']}
                />
                <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                  {graphiquesData.interventionsParPriorite.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.couleur ?? COULEURS_PRIORITES[index % COULEURS_PRIORITES.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Graphique linéaire : évolution stock critique */}
        {graphiquesData.evolutionStockCritique.length > 0 && (
          <Card style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
            <CardHeader>
              <CardTitle
                className="text-base font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                Évolution stock critique
              </CardTitle>
              <CardDescription style={{ color: 'var(--text-muted)' }}>
                Nombre de pièces en dessous du seuil minimum
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={graphiquesData.evolutionStockCritique}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis
                    dataKey="mois"
                    tick={{ fontSize: 12, fill: 'var(--text-muted)' }}
                    axisLine={{ stroke: 'var(--border)' }}
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: 'var(--text-muted)' }}
                    axisLine={{ stroke: 'var(--border)' }}
                  />
                  <Tooltip
                    contentStyle={{
                      fontSize: 12,
                      borderRadius: 8,
                      backgroundColor: 'var(--surface)',
                      border: '1px solid var(--border)',
                      color: 'var(--text-primary)',
                    }}
                    formatter={(value: number) => [value, 'Pièces critiques']}
                  />
                  <Line
                    type="monotone"
                    dataKey="valeur"
                    stroke="#EF4444"
                    strokeWidth={2}
                    dot={{ r: 4, fill: '#EF4444' }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}
      </div>

      {/* ══════════════════════════════════
          Top équipements avec le plus de pannes
          ══════════════════════════════════ */}
      <Card style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
        <CardHeader>
          <CardTitle
            className="text-base font-semibold"
            style={{ color: 'var(--text-primary)' }}
          >
            Top équipements — Pannes les plus fréquentes
          </CardTitle>
          <CardDescription style={{ color: 'var(--text-muted)' }}>
            Classement par nombre d'interventions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {graphiquesData.topEquipementsPannes.map((eq, index) => (
              <div key={eq.equipementId} className="flex items-center gap-4">
                {/* Rang */}
                <div
                  className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold flex-shrink-0"
                  style={{
                    backgroundColor: index === 0 ? 'rgba(245,158,11,0.15)' : 'var(--surface-2)',
                    color: index === 0 ? '#F59E0B' : 'var(--text-muted)',
                  }}
                >
                  {index + 1}
                </div>

                {/* Barre de progression */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                      {eq.nom}
                    </span>
                    <span className="text-sm ml-2 flex-shrink-0" style={{ color: 'var(--text-muted)' }}>
                      {eq.nbPannes} panne{eq.nbPannes > 1 ? 's' : ''}
                    </span>
                  </div>
                  <div
                    className="h-2 rounded-full overflow-hidden"
                    style={{ backgroundColor: 'var(--surface-2)' }}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${(eq.nbPannes / (graphiquesData.topEquipementsPannes[0]?.nbPannes ?? 1)) * 100}%`,
                        backgroundColor: 'var(--ocp-green)',
                        opacity: 1 - index * 0.15,
                      }}
                    />
                  </div>
                </div>

                {/* Durée totale */}
                <div className="text-right flex-shrink-0">
                  <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                    {formatDuree(eq.dureeTotal)}
                  </span>
                  <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                    temps total
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DashboardPage;
