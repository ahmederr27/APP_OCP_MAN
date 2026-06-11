// Page du tableau de bord — KPIs, graphiques et top équipements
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
  ArrowRight,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useKpis, useGraphiques } from '@/hooks/useDashboard';
import { formatDuree } from '@/lib/utils';

// Palette couleurs graphiques
const COULEURS_STATUTS = ['#F59E0B', '#3B82F6', '#10B981', '#EF4444'];
const COULEURS_PRIORITES = ['#EF4444', '#F97316', '#22C55E'];

// ── Composant carte KPI premium ──────────────────────────────
interface KpiCardProps {
  titre: string;
  valeur: string | number;
  sousTitre?: string;
  icon: React.ComponentType<{ className?: string }>;
  couleurBg: string;
  couleurTexte: string;
  couleurIconBg: string;
  tendance?: 'hausse' | 'baisse' | 'stable';
}

const KpiCard: React.FC<KpiCardProps> = ({
  titre,
  valeur,
  sousTitre,
  icon: Icon,
  couleurBg,
  couleurTexte,
  couleurIconBg,
  tendance,
}) => (
  <div
    className={`rounded-xl border border-slate-200 bg-white p-6 shadow-card transition-all duration-200 hover:shadow-card-hover hover:-translate-y-0.5`}
  >
    <div className="flex items-start justify-between">
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
          {titre}
        </p>
        <p className="text-3xl font-bold text-slate-900 leading-none">{valeur}</p>
        {sousTitre && (
          <p className="mt-1.5 text-xs text-slate-500 font-medium">{sousTitre}</p>
        )}
        {tendance && (
          <div className="mt-3 flex items-center gap-1.5">
            {tendance === 'hausse' ? (
              <>
                <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                <span className="text-xs font-semibold text-emerald-600">En hausse ce mois</span>
              </>
            ) : (
              <>
                <TrendingDown className="h-3.5 w-3.5 text-red-500" />
                <span className="text-xs font-semibold text-red-600">En baisse ce mois</span>
              </>
            )}
          </div>
        )}
      </div>
      <div className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl ${couleurIconBg}`}>
        <Icon className={`h-6 w-6 ${couleurTexte}`} />
      </div>
    </div>
  </div>
);

// ── Squelette de chargement ──────────────────────────────────
const LoadingSkeleton: React.FC = () => (
  <div className="flex items-center justify-center h-64">
    <div className="flex flex-col items-center gap-3">
      <Loader2 className="h-8 w-8 animate-spin text-[#00843D]" />
      <p className="text-sm text-slate-500 font-medium">Chargement du tableau de bord...</p>
    </div>
  </div>
);

// ── Tooltip personnalisé recharts ────────────────────────────
const CustomTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number; name: string }>;
  label?: string;
}) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-card-hover text-xs">
        {label && <p className="font-semibold text-slate-700 mb-1">{label}</p>}
        {payload.map((p, i) => (
          <p key={i} className="text-slate-600">
            {p.name} : <span className="font-bold text-slate-900">{p.value}</span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

// ── Composant principal ──────────────────────────────────────
const DashboardPage: React.FC = () => {
  const { data: kpis, isLoading: kpisLoading } = useKpis();
  const { data: graphiques, isLoading: graphiquesLoading } = useGraphiques();

  // Données de démonstration si l'API n'est pas disponible
  const kpisDemoData = useMemo(
    () => ({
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
    }),
    [],
  );

  const kpisData = kpis ?? kpisDemoData;

  const graphiquesDemoData = useMemo(
    () => ({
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
    }),
    [],
  );

  const graphiquesData = graphiques ?? graphiquesDemoData;

  if (kpisLoading || graphiquesLoading) {
    return <LoadingSkeleton />;
  }

  return (
    <div className="space-y-6">
      {/* ── En-tête ── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Tableau de bord</h1>
          <p className="text-sm text-slate-500 mt-1 font-medium">
            Vue d'ensemble des opérations de maintenance — Laverie de Benguerir
          </p>
        </div>
        <Badge
          variant="secondary"
          className="text-xs font-semibold bg-[#E8F5EE] text-[#00843D] border border-[#00843D]/20 px-3 py-1.5"
        >
          <Activity className="mr-1.5 h-3 w-3" />
          Temps réel
        </Badge>
      </div>

      {/* ── KPIs principaux ── */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          titre="Interventions totales"
          valeur={kpisData.totalInterventions}
          sousTitre="Toutes périodes confondues"
          icon={Wrench}
          couleurBg="bg-blue-50"
          couleurTexte="text-blue-600"
          couleurIconBg="bg-blue-100"
          tendance="hausse"
        />
        <KpiCard
          titre="En cours"
          valeur={kpisData.interventionsEnCours}
          sousTitre={`${kpisData.interventionsEnAttente} en attente`}
          icon={Clock}
          couleurBg="bg-amber-50"
          couleurTexte="text-amber-600"
          couleurIconBg="bg-amber-100"
        />
        <KpiCard
          titre="Taux de résolution"
          valeur={`${(kpisData.tauxResolution ?? 0).toFixed(1)}%`}
          sousTitre={`${kpisData.interventionsTerminees} terminées`}
          icon={CheckCircle}
          couleurBg="bg-emerald-50"
          couleurTexte="text-emerald-600"
          couleurIconBg="bg-emerald-100"
          tendance="hausse"
        />
        <KpiCard
          titre="Stock critique"
          valeur={kpisData.piecesStockCritique}
          sousTitre={`Sur ${kpisData.totalPieces} références`}
          icon={AlertTriangle}
          couleurBg={kpisData.piecesStockCritique > 0 ? 'bg-red-50' : 'bg-slate-50'}
          couleurTexte={kpisData.piecesStockCritique > 0 ? 'text-red-600' : 'text-slate-400'}
          couleurIconBg={kpisData.piecesStockCritique > 0 ? 'bg-red-100' : 'bg-slate-100'}
        />
      </div>

      {/* ── KPIs secondaires (métriques techniques) ── */}
      <div className="grid gap-4 sm:grid-cols-3">
        {/* Disponibilité */}
        <div className="rounded-xl border border-green-200 bg-gradient-to-br from-green-50 to-emerald-50 p-5 shadow-card">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-green-100">
              <Factory className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-green-600 mb-1">
                Disponibilité
              </p>
              <p className="text-2xl font-bold text-green-700 leading-none">
                {(kpisData.disponibilite ?? 0).toFixed(1)}%
              </p>
              <p className="text-xs text-green-500 font-medium mt-1">
                {kpisData.equipementsActifs} / {kpisData.totalEquipements} équipements
              </p>
            </div>
          </div>
        </div>

        {/* MTTR */}
        <div className="rounded-xl border border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50 p-5 shadow-card">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-blue-100">
              <Activity className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 mb-1">
                MTTR
              </p>
              <p className="text-2xl font-bold text-blue-700 leading-none">
                {formatDuree(kpisData.mttr)}
              </p>
              <p className="text-xs text-blue-500 font-medium mt-1">
                Temps moyen de réparation
              </p>
            </div>
          </div>
        </div>

        {/* Valeur du stock */}
        <div className="rounded-xl border border-purple-200 bg-gradient-to-br from-purple-50 to-violet-50 p-5 shadow-card">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-purple-100">
              <Package className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-purple-600 mb-1">
                Valeur du stock
              </p>
              <p className="text-2xl font-bold text-purple-700 leading-none">
                {new Intl.NumberFormat('fr-MA', {
                  style: 'currency',
                  currency: 'MAD',
                  maximumFractionDigits: 0,
                }).format(kpisData.valeurStockTotal)}
              </p>
              <p className="text-xs text-purple-500 font-medium mt-1">
                {kpisData.totalPieces} références en stock
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Graphiques ── */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Interventions par mois — barres */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Interventions par mois</CardTitle>
            <CardDescription>Évolution sur les 6 derniers mois</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={graphiquesData.interventionsParMois} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis
                  dataKey="mois"
                  tick={{ fontSize: 11, fill: '#64748b', fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f8fafc' }} />
                <Bar dataKey="valeur" name="Interventions" fill="#00843D" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Répartition par statut — camembert */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Répartition par statut</CardTitle>
            <CardDescription>Distribution actuelle des interventions</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={graphiquesData.interventionsParStatut}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={3}
                  dataKey="count"
                  nameKey="label"
                >
                  {graphiquesData.interventionsParStatut.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.couleur ?? COULEURS_STATUTS[index % COULEURS_STATUTS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ fontSize: 12, borderRadius: 10, border: '1px solid #e2e8f0' }}
                  formatter={(value: number) => [value, 'Interventions']}
                />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  formatter={(value) => (
                    <span style={{ fontSize: 11, color: '#475569', fontWeight: 500 }}>{value}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Répartition par priorité — barres horizontales */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Interventions par priorité</CardTitle>
            <CardDescription>Distribution selon le niveau de priorité</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart
                data={graphiquesData.interventionsParPriorite}
                layout="vertical"
                barSize={22}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  dataKey="label"
                  type="category"
                  tick={{ fontSize: 11, fill: '#64748b', fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                  width={65}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f8fafc' }} />
                <Bar dataKey="count" name="Interventions" radius={[0, 5, 5, 0]}>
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

        {/* Évolution stock critique — courbe */}
        {graphiquesData.evolutionStockCritique.length > 0 && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle>Évolution stock critique</CardTitle>
              <CardDescription>
                Pièces en dessous du seuil minimum sur 6 mois
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={graphiquesData.evolutionStockCritique}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis
                    dataKey="mois"
                    tick={{ fontSize: 11, fill: '#64748b', fontWeight: 500 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="valeur"
                    name="Pièces critiques"
                    stroke="#EF4444"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#EF4444', strokeWidth: 2, stroke: '#fff' }}
                    activeDot={{ r: 6, fill: '#EF4444', stroke: '#fff', strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}
      </div>

      {/* ── Top équipements avec le plus de pannes ── */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Top équipements — Pannes les plus fréquentes</CardTitle>
              <CardDescription className="mt-1">
                Classement par nombre d'interventions correctives
              </CardDescription>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {graphiquesData.topEquipementsPannes.map((eq, index) => (
              <div key={eq.equipementId} className="flex items-center gap-4">
                {/* Rang */}
                <div
                  className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    index === 0
                      ? 'bg-red-100 text-red-600'
                      : index === 1
                      ? 'bg-orange-100 text-orange-600'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {index + 1}
                </div>

                {/* Barre de progression */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm font-semibold text-slate-900 truncate">
                        {eq.nom}
                      </span>
                      <span className="text-[11px] font-medium text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded flex-shrink-0">
                        {eq.reference}
                      </span>
                    </div>
                    <span className="text-sm font-bold text-slate-700 flex-shrink-0 ml-2">
                      {eq.nbPannes} pannes
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${
                          (eq.nbPannes /
                            (graphiquesData.topEquipementsPannes[0]?.nbPannes ?? 1)) *
                          100
                        }%`,
                        backgroundColor:
                          index === 0 ? '#EF4444' : index === 1 ? '#F97316' : '#00843D',
                      }}
                    />
                  </div>
                </div>

                {/* Durée totale */}
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-semibold text-slate-700">{formatDuree(eq.dureeTotal)}</p>
                  <p className="text-[11px] text-slate-400 font-medium">durée totale</p>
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
