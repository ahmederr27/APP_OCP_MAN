// Page de gestion des interventions — tableau, filtres et CRUD
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Plus,
  Search,
  Filter,
  Eye,
  Edit,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Wrench,
  AlertCircle,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { Role } from '@/types/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  useInterventions,
  useCreateIntervention,
  useUpdateIntervention,
  useDeleteIntervention,
  useChangerStatut,
} from '@/hooks/useInterventions';
import { useEquipements } from '@/hooks/useEquipements';
import { useQuery } from '@tanstack/react-query';
import axiosInstance from '@/api/axios';
import type { User } from '@/types/auth';
import type { ApiResponse } from '@/types/common';
import {
  StatutIntervention,
  StatutInterventionLabels,
  PrioriteIntervention,
  PrioriteInterventionLabels,
  type Intervention,
  type InterventionFilters,
} from '@/types/intervention';
import {
  getStatutInterventionClasses,
  getPrioriteClasses,
  formatDateTime,
  formatDuree,
  cn,
} from '@/lib/utils';

// Schéma de validation du formulaire
const interventionSchema = z.object({
  titre: z.string().min(3, 'Le titre doit contenir au moins 3 caractères'),
  description: z.string().min(10, 'La description doit contenir au moins 10 caractères'),
  statut: z.nativeEnum(StatutIntervention).optional(),
  priorite: z.nativeEnum(PrioriteIntervention),
  equipementId: z.string().min(1, "L'équipement est requis"),
  technicienId: z.string().optional(),
  dureeEstimee: z.coerce.number().min(0).optional(),
  dateDebut: z.string().optional(),
  dateFin: z.string().optional(),
}).refine(
  (d) => !d.dateDebut || !d.dateFin || new Date(d.dateFin) >= new Date(d.dateDebut),
  { message: 'La date de fin doit être après la date de début', path: ['dateFin'] },
);

type InterventionFormData = z.infer<typeof interventionSchema>;

const InterventionsPage: React.FC = () => {
  // Récupération du rôle de l'utilisateur connecté pour le contrôle d'accès
  const { user } = useAuthStore();
  const role = user?.role;

  // Droits selon le rôle
  const peutCreer = role === Role.ADMIN || role === Role.INGENIEUR;
  const peutModifier = role === Role.ADMIN || role === Role.INGENIEUR;
  const peutSupprimer = role === Role.ADMIN;
  const peutChangerStatut =
    role === Role.ADMIN ||
    role === Role.RESPONSABLE ||
    role === Role.INGENIEUR ||
    role === Role.TECHNICIEN;

  // États de filtrage et pagination
  const [filters, setFilters] = useState<InterventionFilters>({ page: 0, size: 10 });
  const [searchInput, setSearchInput] = useState('');

  // États des modals
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedIntervention, setSelectedIntervention] = useState<Intervention | null>(null);

  // Hooks de données
  const { data: pageData, isLoading } = useInterventions(filters);
  // Charge tous les équipements pour le Select du formulaire
  const { data: equipementsData } = useEquipements({ size: 100 });
  const equipementsList = equipementsData?.content ?? [];
  // Charge les techniciens actifs pour le Select du formulaire et le filtre
  const { data: techniciensList = [] } = useQuery<User[]>({
    queryKey: ['techniciens'],
    queryFn: async () => {
      const res = await axiosInstance.get<ApiResponse<User[]>>('/users/techniciens');
      return res.data.data;
    },
    staleTime: 120_000,
  });
  const createMutation = useCreateIntervention();
  const updateMutation = useUpdateIntervention();
  const deleteMutation = useDeleteIntervention();
  const changerStatutMutation = useChangerStatut();

  // Formulaire de création/édition
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<InterventionFormData>({
    resolver: zodResolver(interventionSchema),
    defaultValues: {
      priorite: PrioriteIntervention.MOYENNE,
      equipementId: '',
    },
  });

  // Gestion de la recherche avec délai
  const handleSearch = (value: string) => {
    setSearchInput(value);
    setFilters((prev) => ({ ...prev, search: value || undefined, page: 0 }));
  };

  // Ouverture du modal de création
  const handleOpenCreate = () => {
    reset({
      titre: '',
      description: '',
      statut: StatutIntervention.EN_ATTENTE,
      priorite: PrioriteIntervention.MOYENNE,
      equipementId: '',
      dateDebut: undefined,
      dateFin: undefined,
    });
    setIsCreateOpen(true);
  };

  // Ouverture du modal d'édition
  const handleOpenEdit = (intervention: Intervention) => {
    setSelectedIntervention(intervention);
    reset({
      titre: intervention.titre,
      description: intervention.description,
      statut: intervention.statut,
      priorite: intervention.priorite,
      equipementId: intervention.equipement.id,
      technicienId: intervention.technicien?.id,
      dureeEstimee: intervention.dureeEstimee,
      // Tronquer à HH:mm pour l'input datetime-local
      dateDebut: intervention.dateDebut ? intervention.dateDebut.slice(0, 16) : undefined,
      dateFin:   intervention.dateFin   ? intervention.dateFin.slice(0, 16)   : undefined,
    });
    setIsEditOpen(true);
  };

  // Normalise un datetime-local (HH:mm) au format LocalDateTime (HH:mm:ss)
  const normDT = (dt?: string) => (dt ? (dt.length === 16 ? `${dt}:00` : dt) : undefined);

  // Soumission du formulaire de création
  const onCreateSubmit = (data: InterventionFormData) => {
    createMutation.mutate(
      { ...data, dateDebut: normDT(data.dateDebut), dateFin: normDT(data.dateFin) },
      {
        onSuccess: () => {
          setIsCreateOpen(false);
          reset();
        },
      },
    );
  };

  // Soumission du formulaire d'édition
  const onEditSubmit = (data: InterventionFormData) => {
    if (!selectedIntervention) return;
    updateMutation.mutate(
      {
        id: selectedIntervention.id,
        data: { ...data, dateDebut: normDT(data.dateDebut), dateFin: normDT(data.dateFin) },
      },
      { onSuccess: () => setIsEditOpen(false) },
    );
  };

  // Confirmation de suppression
  const handleConfirmDelete = () => {
    if (!selectedIntervention) return;
    deleteMutation.mutate(selectedIntervention.id, {
      onSuccess: () => {
        setIsDeleteOpen(false);
        setSelectedIntervention(null);
      },
    });
  };

  const interventions = pageData?.content ?? [];
  const totalPages = pageData?.totalPages ?? 0;
  const currentPage = filters.page ?? 0;

  return (
    <div className="space-y-6">
      {/* ── En-tête ── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Interventions</h1>
          <p className="text-sm text-slate-500 mt-1 font-medium">
            Gestion des demandes de maintenance et interventions
          </p>
        </div>
        {/* Bouton visible uniquement pour ADMIN et INGENIEUR */}
        {peutCreer && (
          <Button
            onClick={handleOpenCreate}
            className="gap-2 bg-[#00843D] hover:bg-[#006B31] text-white font-medium shadow-sm rounded-lg px-4"
          >
            <Plus className="h-4 w-4" />
            Nouvelle intervention
          </Button>
        )}
      </div>

      {/* ── Filtres ── */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Recherche */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Rechercher une intervention..."
                value={searchInput}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-9 border-slate-200 focus:border-[#00843D] focus:ring-[#00843D]/15"
              />
            </div>

            {/* Filtre statut */}
            <Select
              value={filters.statut ?? 'all'}
              onValueChange={(value) =>
                setFilters((prev) => ({
                  ...prev,
                  statut: value === 'all' ? undefined : (value as StatutIntervention),
                  page: 0,
                }))
              }
            >
              <SelectTrigger className="w-full sm:w-44 border-slate-200">
                <Filter className="mr-2 h-3.5 w-3.5 text-slate-400" />
                <SelectValue placeholder="Statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                {Object.entries(StatutInterventionLabels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Filtre priorité */}
            <Select
              value={filters.priorite ?? 'all'}
              onValueChange={(value) =>
                setFilters((prev) => ({
                  ...prev,
                  priorite: value === 'all' ? undefined : (value as PrioriteIntervention),
                  page: 0,
                }))
              }
            >
              <SelectTrigger className="w-full sm:w-44 border-slate-200">
                <SelectValue placeholder="Priorité" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes priorités</SelectItem>
                {Object.entries(PrioriteInterventionLabels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Filtre technicien */}
            <Select
              value={filters.technicienId ?? 'all'}
              onValueChange={(value) =>
                setFilters((prev) => ({
                  ...prev,
                  technicienId: value === 'all' ? undefined : value,
                  page: 0,
                }))
              }
            >
              <SelectTrigger className="w-full sm:w-52 border-slate-200">
                <SelectValue placeholder="Technicien" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les techniciens</SelectItem>
                {techniciensList.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.prenom} {t.nom}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Tri par date */}
            <Select
              value={`${filters.sortBy ?? 'createdAt'}_${filters.sortDir ?? 'desc'}`}
              onValueChange={(value) => {
                const [sortBy, sortDir] = value.split('_') as [string, 'asc' | 'desc'];
                setFilters((prev) => ({ ...prev, sortBy, sortDir, page: 0 }));
              }}
            >
              <SelectTrigger className="w-full sm:w-52 border-slate-200">
                <SelectValue placeholder="Trier par" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="dateDebut_desc">Date début ↓ récente</SelectItem>
                <SelectItem value="dateDebut_asc">Date début ↑ ancienne</SelectItem>
                <SelectItem value="createdAt_desc">Création ↓ récente</SelectItem>
                <SelectItem value="createdAt_asc">Création ↑ ancienne</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* ── Tableau des interventions ── */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center justify-between">
            <span>Liste des interventions</span>
            {pageData && (
              <span className="text-sm font-normal text-slate-500">
                {pageData.totalElements} résultat{pageData.totalElements > 1 ? 's' : ''}
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center h-48">
              <Loader2 className="h-6 w-6 animate-spin text-[#00843D]" />
            </div>
          ) : interventions.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-center">
              <Wrench className="h-12 w-12 text-slate-200 mb-3" />
              <p className="text-slate-600 font-semibold">Aucune intervention trouvée</p>
              <p className="text-sm text-slate-400 mt-1">
                {searchInput
                  ? 'Modifiez vos critères de recherche'
                  : 'Créez votre première intervention'}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50 border-b border-slate-100">
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500 py-3">
                    Titre
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500 py-3">
                    Équipement
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500 py-3">
                    Statut
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500 py-3">
                    Priorité
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500 py-3">
                    Technicien
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500 py-3">
                    Date début
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500 py-3">
                    Durée est.
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500 py-3 text-right">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {interventions.map((intervention) => (
                  <TableRow
                    key={intervention.id}
                    className="border-b border-slate-100 hover:bg-slate-50 transition-colors"
                  >
                    <TableCell className="font-semibold text-slate-900 max-w-[200px] py-3.5">
                      <p className="truncate">{intervention.titre}</p>
                    </TableCell>
                    <TableCell className="py-3.5">
                      <div>
                        <p className="text-sm font-medium text-slate-800">
                          {intervention.equipement.nom}
                        </p>
                        <p className="text-xs text-slate-400 font-medium">
                          {intervention.equipement.reference}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="py-3.5">
                      <span
                        className={cn(
                          'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold',
                          getStatutInterventionClasses(intervention.statut),
                        )}
                      >
                        {StatutInterventionLabels[intervention.statut]}
                      </span>
                    </TableCell>
                    <TableCell className="py-3.5">
                      <span
                        className={cn(
                          'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold',
                          getPrioriteClasses(intervention.priorite),
                        )}
                      >
                        {PrioriteInterventionLabels[intervention.priorite]}
                      </span>
                    </TableCell>
                    <TableCell className="py-3.5">
                      {intervention.technicien ? (
                        <span className="text-sm font-medium text-slate-700">
                          {intervention.technicien.prenom} {intervention.technicien.nom}
                        </span>
                      ) : (
                        <span className="text-sm text-slate-400 italic">Non assigné</span>
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-slate-600 font-medium py-3.5">
                      {formatDateTime(intervention.dateDebut)}
                    </TableCell>
                    <TableCell className="text-sm text-slate-600 py-3.5">
                      {formatDuree(intervention.dureeEstimee)}
                    </TableCell>
                    <TableCell className="py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        {/* Bouton détail — visible par tous */}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-700"
                          onClick={() => {
                            setSelectedIntervention(intervention);
                            setIsDetailOpen(true);
                          }}
                          title="Voir les détails"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        {/* Bouton modifier — ADMIN et INGENIEUR uniquement */}
                        {peutModifier && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-lg hover:bg-blue-50 text-slate-500 hover:text-blue-600"
                            onClick={() => handleOpenEdit(intervention)}
                            title="Modifier"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        )}
                        {/* Bouton supprimer — ADMIN uniquement */}
                        {peutSupprimer && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600"
                            onClick={() => {
                              setSelectedIntervention(intervention);
                              setIsDeleteOpen(true);
                            }}
                            title="Supprimer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 px-6 py-4">
            <p className="text-sm text-slate-500 font-medium">
              Page {currentPage + 1} sur {totalPages}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setFilters((prev) => ({ ...prev, page: currentPage - 1 }))}
                disabled={currentPage === 0}
                className="border-slate-200 hover:bg-slate-50 rounded-lg"
              >
                <ChevronLeft className="h-4 w-4 mr-1" />
                Précédent
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setFilters((prev) => ({ ...prev, page: currentPage + 1 }))}
                disabled={currentPage >= totalPages - 1}
                className="border-slate-200 hover:bg-slate-50 rounded-lg"
              >
                Suivant
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* ── Modal de création ── */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-lg rounded-xl">
          <DialogHeader>
            <DialogTitle className="text-slate-900">Nouvelle intervention</DialogTitle>
            <DialogDescription className="text-slate-500">
              Créer une nouvelle demande d'intervention de maintenance
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onCreateSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-slate-700" htmlFor="titre">
                Titre *
              </Label>
              <Input
                id="titre"
                placeholder="Ex: Remplacement roulement pompe PC-01"
                {...register('titre')}
                className="border-slate-200 focus:border-[#00843D] focus:ring-[#00843D]/15"
              />
              {errors.titre && (
                <p className="text-xs text-red-500 font-medium">{errors.titre.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-slate-700" htmlFor="description">
                Description *
              </Label>
              <textarea
                id="description"
                className="flex min-h-[80px] w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00843D]/20 focus:border-[#00843D] disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="Description détaillée de l'intervention..."
                {...register('description')}
              />
              {errors.description && (
                <p className="text-xs text-red-500 font-medium">{errors.description.message}</p>
              )}
            </div>
            {/* Ligne 1 : Statut + Priorité */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">Statut</Label>
                <Select
                  value={watch('statut') ?? StatutIntervention.EN_ATTENTE}
                  onValueChange={(v) => setValue('statut', v as StatutIntervention)}
                >
                  <SelectTrigger className="border-slate-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(StatutInterventionLabels).map(([value, label]) => (
                      <SelectItem key={value} value={value}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">Priorité *</Label>
                <Select
                  value={watch('priorite')}
                  onValueChange={(v) => setValue('priorite', v as PrioriteIntervention)}
                >
                  <SelectTrigger className="border-slate-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(PrioriteInterventionLabels).map(([value, label]) => (
                      <SelectItem key={value} value={value}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            {/* Ligne 2 : Date début + Date fin + Durée */}
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700" htmlFor="dateDebut">
                  Date début
                </Label>
                <Input
                  id="dateDebut"
                  type="datetime-local"
                  {...register('dateDebut')}
                  className="border-slate-200 focus:border-[#00843D] focus:ring-[#00843D]/15"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700" htmlFor="dateFin">
                  Date fin
                </Label>
                <Input
                  id="dateFin"
                  type="datetime-local"
                  {...register('dateFin')}
                  className="border-slate-200 focus:border-[#00843D] focus:ring-[#00843D]/15"
                />
                {'dateFin' in errors && errors.dateFin && (
                  <p className="text-xs text-red-500 font-medium">{(errors as { dateFin?: { message?: string } }).dateFin?.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700" htmlFor="dureeEstimeeC">
                  Durée (h)
                </Label>
                <Input
                  id="dureeEstimeeC"
                  type="number"
                  min="0"
                  step="0.5"
                  placeholder="4"
                  {...register('dureeEstimee')}
                  className="border-slate-200 focus:border-[#00843D] focus:ring-[#00843D]/15"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-slate-700">Équipement *</Label>
              <Select
                value={watch('equipementId')}
                onValueChange={(v) => setValue('equipementId', v, { shouldValidate: true })}
              >
                <SelectTrigger className="border-slate-200">
                  <SelectValue placeholder="Sélectionner un équipement" />
                </SelectTrigger>
                <SelectContent>
                  {equipementsList.map((eq) => (
                    <SelectItem key={eq.id} value={eq.id}>
                      {eq.nom} — {eq.reference}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.equipementId && (
                <p className="text-xs text-red-500 font-medium flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {errors.equipementId.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-slate-700">Technicien assigné</Label>
              <Select
                value={watch('technicienId') ?? 'none'}
                onValueChange={(v) => setValue('technicienId', v === 'none' ? undefined : v)}
              >
                <SelectTrigger className="border-slate-200">
                  <SelectValue placeholder="Non assigné" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">— Non assigné —</SelectItem>
                  {techniciensList.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.prenom} {t.nom}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsCreateOpen(false)}
                className="border-slate-200 hover:bg-slate-50 rounded-lg"
              >
                Annuler
              </Button>
              <Button
                type="submit"
                disabled={createMutation.isPending}
                className="bg-[#00843D] hover:bg-[#006B31] text-white rounded-lg"
              >
                {createMutation.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Créer l'intervention
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ── Modal d'édition ── */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-lg rounded-xl">
          <DialogHeader>
            <DialogTitle className="text-slate-900">Modifier l'intervention</DialogTitle>
            <DialogDescription className="text-slate-500">
              Mise à jour des informations de l'intervention
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onEditSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-slate-700" htmlFor="edit-titre">
                Titre *
              </Label>
              <Input
                id="edit-titre"
                {...register('titre')}
                className="border-slate-200 focus:border-[#00843D] focus:ring-[#00843D]/15"
              />
              {errors.titre && (
                <p className="text-xs text-red-500 font-medium">{errors.titre.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-slate-700" htmlFor="edit-description">
                Description *
              </Label>
              <textarea
                id="edit-description"
                className="flex min-h-[80px] w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#00843D]/20 focus:border-[#00843D]"
                {...register('description')}
              />
              {errors.description && (
                <p className="text-xs text-red-500 font-medium">{errors.description.message}</p>
              )}
            </div>
            {/* Ligne 1 : Statut + Priorité */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">Statut</Label>
                <Select
                  value={watch('statut') ?? StatutIntervention.EN_ATTENTE}
                  onValueChange={(v) => setValue('statut', v as StatutIntervention)}
                >
                  <SelectTrigger className="border-slate-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(StatutInterventionLabels).map(([value, label]) => (
                      <SelectItem key={value} value={value}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">Priorité</Label>
                <Select
                  value={watch('priorite')}
                  onValueChange={(v) => setValue('priorite', v as PrioriteIntervention)}
                >
                  <SelectTrigger className="border-slate-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(PrioriteInterventionLabels).map(([value, label]) => (
                      <SelectItem key={value} value={value}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            {/* Ligne 2 : Date début + Date fin + Durée */}
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700" htmlFor="edit-dateDebut">
                  Date début
                </Label>
                <Input
                  id="edit-dateDebut"
                  type="datetime-local"
                  {...register('dateDebut')}
                  className="border-slate-200 focus:border-[#00843D] focus:ring-[#00843D]/15"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700" htmlFor="edit-dateFin">
                  Date fin
                </Label>
                <Input
                  id="edit-dateFin"
                  type="datetime-local"
                  {...register('dateFin')}
                  className="border-slate-200 focus:border-[#00843D] focus:ring-[#00843D]/15"
                />
                {'dateFin' in errors && errors.dateFin && (
                  <p className="text-xs text-red-500 font-medium">{(errors as { dateFin?: { message?: string } }).dateFin?.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700" htmlFor="edit-duree">
                  Durée (h)
                </Label>
                <Input
                  id="edit-duree"
                  type="number"
                  min="0"
                  step="0.5"
                  {...register('dureeEstimee')}
                  className="border-slate-200 focus:border-[#00843D] focus:ring-[#00843D]/15"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-slate-700">Technicien assigné</Label>
              <Select
                value={watch('technicienId') ?? 'none'}
                onValueChange={(v) => setValue('technicienId', v === 'none' ? undefined : v)}
              >
                <SelectTrigger className="border-slate-200">
                  <SelectValue placeholder="Non assigné" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">— Non assigné —</SelectItem>
                  {techniciensList.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.prenom} {t.nom}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Changement de statut — visible pour tous les rôles autorisés */}
            {selectedIntervention && peutChangerStatut && (
              <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 space-y-2.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Changer le statut
                </Label>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(StatutInterventionLabels).map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() =>
                        changerStatutMutation.mutate({
                          id: selectedIntervention.id,
                          request: { statut: value as StatutIntervention },
                        })
                      }
                      className={cn(
                        'rounded-full border px-3 py-1 text-xs font-semibold transition-all',
                        selectedIntervention.statut === value
                          ? getStatutInterventionClasses(value as StatutIntervention)
                          : 'border-slate-200 text-slate-500 hover:border-slate-400 hover:text-slate-700',
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsEditOpen(false)}
                className="border-slate-200 hover:bg-slate-50 rounded-lg"
              >
                Annuler
              </Button>
              <Button
                type="submit"
                disabled={updateMutation.isPending}
                className="bg-[#00843D] hover:bg-[#006B31] text-white rounded-lg"
              >
                {updateMutation.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Enregistrer
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ── Modal de détail ── */}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="max-w-lg rounded-xl">
          <DialogHeader>
            <DialogTitle className="text-slate-900">Détails de l'intervention</DialogTitle>
          </DialogHeader>
          {selectedIntervention && (
            <div className="space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Titre
                </p>
                <p className="font-semibold text-slate-900">{selectedIntervention.titre}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Description
                </p>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {selectedIntervention.description}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Statut
                  </p>
                  <span
                    className={cn(
                      'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold',
                      getStatutInterventionClasses(selectedIntervention.statut),
                    )}
                  >
                    {StatutInterventionLabels[selectedIntervention.statut]}
                  </span>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Priorité
                  </p>
                  <span
                    className={cn(
                      'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold',
                      getPrioriteClasses(selectedIntervention.priorite),
                    )}
                  >
                    {PrioriteInterventionLabels[selectedIntervention.priorite]}
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                    Équipement
                  </p>
                  <p className="text-sm font-semibold text-slate-800">
                    {selectedIntervention.equipement.nom}
                  </p>
                  <p className="text-xs text-slate-400 font-medium">
                    {selectedIntervention.equipement.reference}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                    Technicien
                  </p>
                  <p className="text-sm text-slate-700 font-medium">
                    {selectedIntervention.technicien
                      ? `${selectedIntervention.technicien.prenom} ${selectedIntervention.technicien.nom}`
                      : 'Non assigné'}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                    Date de début
                  </p>
                  <p className="text-sm text-slate-700 font-medium">
                    {formatDateTime(selectedIntervention.dateDebut)}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                    Durée estimée
                  </p>
                  <p className="text-sm text-slate-700 font-medium">
                    {formatDuree(selectedIntervention.dureeEstimee)}
                  </p>
                </div>
              </div>
              {selectedIntervention.rapport && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                    Rapport
                  </p>
                  <p className="text-sm text-slate-700 bg-slate-50 rounded-lg border border-slate-200 p-3 mt-1 leading-relaxed">
                    {selectedIntervention.rapport}
                  </p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* ── Modal de confirmation de suppression ── */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent className="max-w-sm rounded-xl">
          <DialogHeader>
            <DialogTitle className="text-slate-900">Confirmer la suppression</DialogTitle>
            <DialogDescription className="text-slate-500">
              Êtes-vous sûr de vouloir supprimer l'intervention{' '}
              <span className="font-semibold text-slate-700">
                "{selectedIntervention?.titre}"
              </span>{' '}
              ? Cette action est irréversible.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setIsDeleteOpen(false)}
              className="border-slate-200 hover:bg-slate-50 rounded-lg"
            >
              Annuler
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={deleteMutation.isPending}
              className="rounded-lg"
            >
              {deleteMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Supprimer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default InterventionsPage;
