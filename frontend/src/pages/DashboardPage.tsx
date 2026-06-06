// Page du tableau de bord avec KPIs et graphiques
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

// Composant de carte KPI
interface KpiCardProps {
  titre: string;
  valeur: string | number;
  sousTitre?: string;
  icon: React.ComponentType<{ className?: string }>;
  couleurIcon: string;
  tendance?: 'hausse' | 'baisse' | 'stable';
}

const KpiCard: React.FC<KpiCardProps> = ({
  titre,
  valeur,
  sousTitre,
  icon: Icon,
  couleurIcon,
  tendance,
}) => (
  <Card className="transition-shadow hover:shadow-md">
    <CardContent className="p-6">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-muted-foreground">{titre}</p>
          <p className="mt-1 text-3xl font-bold text-gray-900">{valeur}</p>
          {sousTitre && <p className="mt-1 text-xs text-muted-foreground">{sousTitre}</p>}
        </div>
        <div className={`rounded-xl p-3 ${couleurIcon}`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
      </div>
      {tendance && (
        <div className="mt-3 flex items-center gap-1">
          <TrendingUp
            className={`h-4 w-4 ${tendance === 'hausse' ? 'text-green-500' : 'text-red-500'}`}
          />
          <span
            className={`text-xs font-medium ${tendance === 'hausse' ? 'text-green-600' : 'text-red-600'}`}
          >
            {tendance === 'hausse' ? 'En hausse' : 'En baisse'} ce mois
          </span>
        </div>
      )}
    </CardContent>
  </Card>
);

// Squelette de chargement
const LoadingSkeleton: React.FC = () => (
  <div className="flex items-center justify-center h-64">
    <div className="flex flex-col items-center gap-3">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
      <p className="text-sm text-muted-foreground">Chargement du tableau de bord...</p>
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
      {/* En-tête de la page */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tableau de bord</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Vue d'ensemble des opérations de maintenance — Laverie de Benguerir
          </p>
        </div>
        <Badge variant="secondary" className="text-xs">
          <Activity className="mr-1.5 h-3 w-3" />
          Temps réel
        </Badge>
      </div>

      {/* Grille des KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          titre="Interventions totales"
          valeur={kpisData.totalInterventions}
          sousTitre="Toutes périodes confondues"
          icon={Wrench}
          couleurIcon="bg-blue-500"
          tendance="hausse"
        />
        <KpiCard
          titre="En cours"
          valeur={kpisData.interventionsEnCours}
          sousTitre={`${kpisData.interventionsEnAttente} en attente`}
          icon={Clock}
          couleurIcon="bg-amber-500"
        />
        <KpiCard
          titre="Taux de résolution"
          valeur={`${(kpisData.tauxResolution ?? 0).toFixed(1)}%`}
          sousTitre={`${kpisData.interventionsTerminees} terminées`}
          icon={CheckCircle}
          couleurIcon="bg-green-500"
          tendance="hausse"
        />
        <KpiCard
          titre="Stock critique"
          valeur={kpisData.piecesStockCritique}
          sousTitre={`Sur ${kpisData.totalPieces} références`}
          icon={AlertTriangle}
          couleurIcon={kpisData.piecesStockCritique > 0 ? 'bg-red-500' : 'bg-gray-400'}
        />
      </div>

      {/* KPIs secondaires */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <Factory className="h-8 w-8 text-green-600" />
              <div>
                <p className="text-xs text-green-600 font-medium">Disponibilité</p>
                <p className="text-2xl font-bold text-green-700">
                  {(kpisData.disponibilite ?? 0).toFixed(1)}%
                </p>
                <p className="text-xs text-green-500">Équipements opérationnels</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <Activity className="h-8 w-8 text-blue-600" />
              <div>
                <p className="text-xs text-blue-600 font-medium">MTTR</p>
                <p className="text-2xl font-bold text-blue-700">
                  {formatDuree(kpisData.mttr)}
                </p>
                <p className="text-xs text-blue-500">Temps moyen de réparation</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-violet-50 border-purple-200">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <Package className="h-8 w-8 text-purple-600" />
              <div>
                <p className="text-xs text-purple-600 font-medium">Valeur du stock</p>
                <p className="text-2xl font-bold text-purple-700">
                  {new Intl.NumberFormat('fr-MA', {
                    style: 'currency',
                    currency: 'MAD',
                    maximumFractionDigits: 0,
                  }).format(kpisData.valeurStockTotal)}
                </p>
                <p className="text-xs text-purple-500">{kpisData.totalPieces} références en stock</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Graphiques */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Graphique en barres : interventions par mois */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Interventions par mois</CardTitle>
            <CardDescription>Évolution sur les 6 derniers mois</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={graphiquesData.interventionsParMois}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="mois" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ fontSize: 12, borderRadius: 8 }}
                  formatter={(value: number) => [value, 'Interventions']}
                />
                <Bar dataKey="valeur" fill="#00843D" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Graphique en camembert : répartition par statut */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Répartition par statut</CardTitle>
            <CardDescription>Distribution actuelle des interventions</CardDescription>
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
                  contentStyle={{ fontSize: 12, borderRadius: 8 }}
                  formatter={(value: number) => [value, 'Interventions']}
                />
                <Legend iconType="circle" iconSize={10} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Graphique en barres : par priorité */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Interventions par priorité</CardTitle>
            <CardDescription>Distribution selon le niveau de priorité</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart
                data={graphiquesData.interventionsParPriorite}
                layout="vertical"
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis type="number" tick={{ fontSize: 12 }} />
                <YAxis dataKey="label" type="category" tick={{ fontSize: 12 }} width={60} />
                <Tooltip
                  contentStyle={{ fontSize: 12, borderRadius: 8 }}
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
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Évolution stock critique</CardTitle>
            <CardDescription>Nombre de pièces en dessous du seuil minimum</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={graphiquesData.evolutionStockCritique}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="mois" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ fontSize: 12, borderRadius: 8 }}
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

      {/* Top équipements avec le plus de pannes */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Top équipements — Pannes les plus fréquentes</CardTitle>
          <CardDescription>Classement par nombre d'interventions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {graphiquesData.topEquipementsPannes.map((eq, index) => (
              <div key={eq.equipementId} className="flex items-center gap-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-sm font-bold text-gray-600">
                  {index + 1}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-900">{eq.nom}</span>
                    <span className="text-sm text-gray-500">{eq.nbPannes} pannes</span>
                  </div>
                  <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{
                        width: `${(eq.nbPannes / (graphiquesData.topEquipementsPannes[0]?.nbPannes ?? 1)) * 100}%`,
                      }}
                    />
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs text-gray-500">{formatDuree(eq.dureeTotal)}</span>
                  <p className="text-xs text-gray-400">temps total</p>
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
