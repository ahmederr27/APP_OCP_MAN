// Page de gestion des interventions avec tableau, filtres et CRUD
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
} from 'lucide-react';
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
  priorite: z.nativeEnum(PrioriteIntervention),
  equipementId: z.string().min(1, 'L\'équipement est requis'),
  technicienId: z.string().optional(),
  dureeEstimee: z.coerce.number().min(0).optional(),
});

type InterventionFormData = z.infer<typeof interventionSchema>;

const InterventionsPage: React.FC = () => {
  // États de filtrage et pagination
  const [filters, setFilters] = useState<InterventionFilters>({
    page: 0,
    size: 10,
  });
  const [searchInput, setSearchInput] = useState('');

  // États des modals
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedIntervention, setSelectedIntervention] = useState<Intervention | null>(null);

  // Hooks de données
  const { data: pageData, isLoading } = useInterventions(filters);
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
      priorite: PrioriteIntervention.MOYENNE,
      equipementId: '',
    });
    setIsCreateOpen(true);
  };

  // Ouverture du modal d'édition
  const handleOpenEdit = (intervention: Intervention) => {
    setSelectedIntervention(intervention);
    reset({
      titre: intervention.titre,
      description: intervention.description,
      priorite: intervention.priorite,
      equipementId: intervention.equipement.id,
      technicienId: intervention.technicien?.id,
      dureeEstimee: intervention.dureeEstimee,
    });
    setIsEditOpen(true);
  };

  // Soumission du formulaire de création
  const onCreateSubmit = (data: InterventionFormData) => {
    createMutation.mutate(data, {
      onSuccess: () => {
        setIsCreateOpen(false);
        reset();
      },
    });
  };

  // Soumission du formulaire d'édition
  const onEditSubmit = (data: InterventionFormData) => {
    if (!selectedIntervention) return;
    updateMutation.mutate(
      { id: selectedIntervention.id, data },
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
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Interventions</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Gestion des demandes de maintenance et interventions
          </p>
        </div>
        <Button onClick={handleOpenCreate} className="gap-2">
          <Plus className="h-4 w-4" />
          Nouvelle intervention
        </Button>
      </div>

      {/* Filtres */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Recherche */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
              <Input
                placeholder="Rechercher une intervention..."
                value={searchInput}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-9"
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
              <SelectTrigger className="w-full sm:w-44">
                <Filter className="mr-2 h-4 w-4 text-[var(--text-muted)]" />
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
              <SelectTrigger className="w-full sm:w-44">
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
          </div>
        </CardContent>
      </Card>

      {/* Tableau des interventions */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center justify-between">
            <span>Liste des interventions</span>
            {pageData && (
              <span className="text-sm font-normal text-muted-foreground">
                {pageData.totalElements} résultat{pageData.totalElements > 1 ? 's' : ''}
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center h-48">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : interventions.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-center">
              <Wrench className="h-12 w-12 text-[var(--text-muted)] mb-3" />
              <p className="text-[var(--text-secondary)] font-medium">Aucune intervention trouvée</p>
              <p className="text-sm text-[var(--text-muted)] mt-1">
                {searchInput ? 'Modifiez vos critères de recherche' : 'Créez votre première intervention'}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Titre</TableHead>
                  <TableHead>Équipement</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Priorité</TableHead>
                  <TableHead>Technicien</TableHead>
                  <TableHead>Date début</TableHead>
                  <TableHead>Durée est.</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {interventions.map((intervention) => (
                  <TableRow key={intervention.id}>
                    <TableCell className="font-medium max-w-[200px]">
                      <p className="truncate">{intervention.titre}</p>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="text-sm font-medium">{intervention.equipement.nom}</p>
                        <p className="text-xs text-[var(--text-muted)]">{intervention.equipement.reference}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span
                        className={cn(
                          'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold',
                          getStatutInterventionClasses(intervention.statut),
                        )}
                      >
                        {StatutInterventionLabels[intervention.statut]}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span
                        className={cn(
                          'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold',
                          getPrioriteClasses(intervention.priorite),
                        )}
                      >
                        {PrioriteInterventionLabels[intervention.priorite]}
                      </span>
                    </TableCell>
                    <TableCell>
                      {intervention.technicien ? (
                        <span className="text-sm">
                          {intervention.technicien.prenom} {intervention.technicien.nom}
                        </span>
                      ) : (
                        <span className="text-sm text-[var(--text-muted)]">Non assigné</span>
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-[var(--text-secondary)]">
                      {formatDateTime(intervention.dateDebut)}
                    </TableCell>
                    <TableCell className="text-sm text-[var(--text-secondary)]">
                      {formatDuree(intervention.dureeEstimee)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => {
                            setSelectedIntervention(intervention);
                            setIsDetailOpen(true);
                          }}
                          title="Voir les détails"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleOpenEdit(intervention)}
                          title="Modifier"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50"
                          onClick={() => {
                            setSelectedIntervention(intervention);
                            setIsDeleteOpen(true);
                          }}
                          title="Supprimer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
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
          <div className="flex items-center justify-between border-t p-4">
            <p className="text-sm text-muted-foreground">
              Page {currentPage + 1} sur {totalPages}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setFilters((prev) => ({ ...prev, page: currentPage - 1 }))}
                disabled={currentPage === 0}
              >
                <ChevronLeft className="h-4 w-4" />
                Précédent
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setFilters((prev) => ({ ...prev, page: currentPage + 1 }))}
                disabled={currentPage >= totalPages - 1}
              >
                Suivant
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Modal de création */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Nouvelle intervention</DialogTitle>
            <DialogDescription>
              Créer une nouvelle demande d'intervention de maintenance
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onCreateSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="titre">Titre *</Label>
              <Input id="titre" placeholder="Ex: Remplacement roulement pompe PC-01" {...register('titre')} />
              {errors.titre && <p className="text-xs text-red-600">{errors.titre.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="description">Description *</Label>
              <textarea
                id="description"
                className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="Description détaillée de l'intervention..."
                {...register('description')}
              />
              {errors.description && <p className="text-xs text-red-600">{errors.description.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Priorité *</Label>
                <Select
                  value={watch('priorite')}
                  onValueChange={(v) => setValue('priorite', v as PrioriteIntervention)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(PrioriteInterventionLabels).map(([value, label]) => (
                      <SelectItem key={value} value={value}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="dureeEstimee">Durée estimée (h)</Label>
                <Input
                  id="dureeEstimee"
                  type="number"
                  min="0"
                  step="0.5"
                  placeholder="4"
                  {...register('dureeEstimee')}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="equipementId">ID Équipement *</Label>
              <Input
                id="equipementId"
                placeholder="UUID de l'équipement"
                {...register('equipementId')}
              />
              {errors.equipementId && <p className="text-xs text-red-600">{errors.equipementId.message}</p>}
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>
                Annuler
              </Button>
              <Button type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Créer l'intervention
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal d'édition */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Modifier l'intervention</DialogTitle>
            <DialogDescription>Mise à jour des informations de l'intervention</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onEditSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="edit-titre">Titre *</Label>
              <Input id="edit-titre" {...register('titre')} />
              {errors.titre && <p className="text-xs text-red-600">{errors.titre.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-description">Description *</Label>
              <textarea
                id="edit-description"
                className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                {...register('description')}
              />
              {errors.description && <p className="text-xs text-red-600">{errors.description.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Priorité</Label>
                <Select
                  value={watch('priorite')}
                  onValueChange={(v) => setValue('priorite', v as PrioriteIntervention)}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(PrioriteInterventionLabels).map(([value, label]) => (
                      <SelectItem key={value} value={value}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-duree">Durée estimée (h)</Label>
                <Input id="edit-duree" type="number" min="0" step="0.5" {...register('dureeEstimee')} />
              </div>
            </div>

            {/* Changement de statut */}
            {selectedIntervention && (
              <div className="rounded-lg bg-[var(--background)] p-3 space-y-2">
                <Label className="text-xs text-[var(--text-secondary)]">Changer le statut</Label>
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
                        'rounded-full border px-3 py-1 text-xs font-medium transition-all',
                        selectedIntervention.statut === value
                          ? getStatutInterventionClasses(value as StatutIntervention)
                          : 'border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--text-muted)]',
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsEditOpen(false)}>
                Annuler
              </Button>
              <Button type="submit" disabled={updateMutation.isPending}>
                {updateMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Enregistrer
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal de détail */}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Détails de l'intervention</DialogTitle>
          </DialogHeader>
          {selectedIntervention && (
            <div className="space-y-4">
              <div>
                <p className="text-xs font-medium text-[var(--text-secondary)]">Titre</p>
                <p className="font-medium">{selectedIntervention.titre}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-[var(--text-secondary)]">Description</p>
                <p className="text-sm">{selectedIntervention.description}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-medium text-[var(--text-secondary)]">Statut</p>
                  <span className={cn('inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold mt-1', getStatutInterventionClasses(selectedIntervention.statut))}>
                    {StatutInterventionLabels[selectedIntervention.statut]}
                  </span>
                </div>
                <div>
                  <p className="text-xs font-medium text-[var(--text-secondary)]">Priorité</p>
                  <span className={cn('inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold mt-1', getPrioriteClasses(selectedIntervention.priorite))}>
                    {PrioriteInterventionLabels[selectedIntervention.priorite]}
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-medium text-[var(--text-secondary)]">Équipement</p>
                  <p className="text-sm font-medium">{selectedIntervention.equipement.nom}</p>
                  <p className="text-xs text-[var(--text-muted)]">{selectedIntervention.equipement.reference}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-[var(--text-secondary)]">Technicien</p>
                  <p className="text-sm">
                    {selectedIntervention.technicien
                      ? `${selectedIntervention.technicien.prenom} ${selectedIntervention.technicien.nom}`
                      : 'Non assigné'}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-medium text-[var(--text-secondary)]">Date de début</p>
                  <p className="text-sm">{formatDateTime(selectedIntervention.dateDebut)}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-[var(--text-secondary)]">Durée estimée</p>
                  <p className="text-sm">{formatDuree(selectedIntervention.dureeEstimee)}</p>
                </div>
              </div>
              {selectedIntervention.rapport && (
                <div>
                  <p className="text-xs font-medium text-[var(--text-secondary)]">Rapport</p>
                  <p className="text-sm bg-[var(--background)] rounded p-3 mt-1">{selectedIntervention.rapport}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Modal de confirmation de suppression */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Confirmer la suppression</DialogTitle>
            <DialogDescription>
              Êtes-vous sûr de vouloir supprimer l'intervention{' '}
              <span className="font-medium">"{selectedIntervention?.titre}"</span> ?
              Cette action est irréversible.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteOpen(false)}>
              Annuler
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Supprimer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default InterventionsPage;
