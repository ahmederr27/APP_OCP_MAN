// Page de gestion des équipements avec grille de cartes et scanner QR
import { useState, useCallback, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  QrCode,
  Factory,
  Loader2,
  MapPin,
  Tag,
  Calendar,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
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
  useEquipements,
  useCreateEquipement,
  useUpdateEquipement,
  useDeleteEquipement,
} from '@/hooks/useEquipements';
import {
  StatutEquipement,
  StatutEquipementLabels,
  CATEGORIES_EQUIPEMENTS,
  type Equipement,
  type EquipementFilters,
} from '@/types/equipement';
import { getStatutEquipementClasses, formatDate, cn } from '@/lib/utils';

// Composant QR Code généré côté frontend
const QrCodeImage: React.FC<{ value: string; size?: number }> = ({ value, size = 192 }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, value, {
        width: size,
        margin: 2,
        color: { dark: '#1a1a1a', light: '#ffffff' },
      });
    }
  }, [value, size]);

  return <canvas ref={canvasRef} className="rounded-lg border" />;
};

// Schéma de validation
const equipementSchema = z.object({
  nom: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
  reference: z.string().min(2, 'La référence est requise'),
  categorie: z.string().min(1, 'La catégorie est requise'),
  localisation: z.string().min(2, 'La localisation est requise'),
  statut: z.nativeEnum(StatutEquipement),
  marque: z.string().optional(),
  modele: z.string().optional(),
  dateInstallation: z.string().optional(),
});

type EquipementFormData = z.infer<typeof equipementSchema>;

// Composant carte équipement
interface EquipementCardProps {
  equipement: Equipement;
  onEdit: (e: Equipement) => void;
  onDelete: (e: Equipement) => void;
  onQrCode: (e: Equipement) => void;
}

const EquipementCard: React.FC<EquipementCardProps> = ({
  equipement,
  onEdit,
  onDelete,
  onQrCode,
}) => {
  // Couleur de fond selon le statut
  const headerColors: Record<StatutEquipement, string> = {
    [StatutEquipement.ACTIF]: 'bg-green-50 border-green-200',
    [StatutEquipement.EN_PANNE]: 'bg-red-50 border-red-200',
    [StatutEquipement.MAINTENANCE]: 'bg-yellow-50 border-yellow-200',
  };

  return (
    <Card className="transition-all hover:shadow-md">
      <CardHeader className={cn('rounded-t-lg pb-3 border-b', headerColors[equipement.statut])}>
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-[var(--text-primary)] truncate">{equipement.nom}</h3>
            <p className="text-xs text-[var(--text-secondary)] font-mono mt-0.5">{equipement.reference}</p>
          </div>
          <span
            className={cn(
              'inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold shrink-0',
              getStatutEquipementClasses(equipement.statut),
            )}
          >
            {StatutEquipementLabels[equipement.statut]}
          </span>
        </div>
      </CardHeader>
      <CardContent className="p-4 space-y-2">
        <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
          <Tag className="h-3.5 w-3.5 text-[var(--text-muted)] shrink-0" />
          <span>{equipement.categorie}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
          <MapPin className="h-3.5 w-3.5 text-[var(--text-muted)] shrink-0" />
          <span className="truncate">{equipement.localisation}</span>
        </div>
        {equipement.marque && (
          <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
            <Factory className="h-3.5 w-3.5 text-[var(--text-muted)] shrink-0" />
            <span>
              {equipement.marque}
              {equipement.modele && ` — ${equipement.modele}`}
            </span>
          </div>
        )}
        {equipement.dateInstallation && (
          <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
            <Calendar className="h-3.5 w-3.5 text-[var(--text-muted)] shrink-0" />
            <span>Installé le {formatDate(equipement.dateInstallation)}</span>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-1 pt-2 border-t">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 gap-1.5 text-xs"
            onClick={() => onQrCode(equipement)}
          >
            <QrCode className="h-3.5 w-3.5" />
            QR
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-8"
            onClick={() => onEdit(equipement)}
          >
            <Edit className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 text-red-500 hover:text-red-700 hover:bg-red-50"
            onClick={() => onDelete(equipement)}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

const EquipementsPage: React.FC = () => {
  const [filters, setFilters] = useState<EquipementFilters>({ page: 0, size: 12 });
  const [searchInput, setSearchInput] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isQrOpen, setIsQrOpen] = useState(false);
  const [selectedEquipement, setSelectedEquipement] = useState<Equipement | null>(null);

  const { data: pageData, isLoading } = useEquipements(filters);
  const createMutation = useCreateEquipement();
  const updateMutation = useUpdateEquipement();
  const deleteMutation = useDeleteEquipement();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<EquipementFormData>({
    resolver: zodResolver(equipementSchema),
    defaultValues: { statut: StatutEquipement.ACTIF },
  });

  const handleSearch = (value: string) => {
    setSearchInput(value);
    setFilters((prev) => ({ ...prev, search: value || undefined, page: 0 }));
  };

  const handleOpenCreate = () => {
    reset({ statut: StatutEquipement.ACTIF, nom: '', reference: '', categorie: '', localisation: '' });
    setIsCreateOpen(true);
  };

  const handleOpenEdit = useCallback((equipement: Equipement) => {
    setSelectedEquipement(equipement);
    reset({
      nom: equipement.nom,
      reference: equipement.reference,
      categorie: equipement.categorie,
      localisation: equipement.localisation,
      statut: equipement.statut,
      marque: equipement.marque ?? '',
      modele: equipement.modele ?? '',
      dateInstallation: equipement.dateInstallation ?? '',
    });
    setIsEditOpen(true);
  }, [reset]);

  const handleOpenDelete = useCallback((equipement: Equipement) => {
    setSelectedEquipement(equipement);
    setIsDeleteOpen(true);
  }, []);

  const handleOpenQrCode = useCallback((equipement: Equipement) => {
    setSelectedEquipement(equipement);
    setIsQrOpen(true);
  }, []);

  const onCreateSubmit = (data: EquipementFormData) => {
    createMutation.mutate(data, { onSuccess: () => { setIsCreateOpen(false); reset(); } });
  };

  const onEditSubmit = (data: EquipementFormData) => {
    if (!selectedEquipement) return;
    updateMutation.mutate(
      { id: selectedEquipement.id, data },
      { onSuccess: () => setIsEditOpen(false) },
    );
  };

  const handleConfirmDelete = () => {
    if (!selectedEquipement) return;
    deleteMutation.mutate(selectedEquipement.id, {
      onSuccess: () => { setIsDeleteOpen(false); setSelectedEquipement(null); },
    });
  };

  const equipements = pageData?.content ?? [];
  const totalPages = pageData?.totalPages ?? 0;
  const currentPage = filters.page ?? 0;

  // Formulaire partagé création/édition
  const EquipementForm = ({ onSubmit, isSubmitting }: {
    onSubmit: (data: EquipementFormData) => void;
    isSubmitting: boolean;
  }) => (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="nom">Nom *</Label>
          <Input id="nom" placeholder="Pompe centrifuge PC-01" {...register('nom')} />
          {errors.nom && <p className="text-xs text-red-600">{errors.nom.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="reference">Référence *</Label>
          <Input id="reference" placeholder="PC-01" {...register('reference')} />
          {errors.reference && <p className="text-xs text-red-600">{errors.reference.message}</p>}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label>Catégorie *</Label>
          <Select
            value={watch('categorie')}
            onValueChange={(v) => setValue('categorie', v)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Sélectionner..." />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES_EQUIPEMENTS.map((cat) => (
                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.categorie && <p className="text-xs text-red-600">{errors.categorie.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label>Statut *</Label>
          <Select
            value={watch('statut')}
            onValueChange={(v) => setValue('statut', v as StatutEquipement)}
          >
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {Object.entries(StatutEquipementLabels).map(([value, label]) => (
                <SelectItem key={value} value={value}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="localisation">Localisation *</Label>
        <Input id="localisation" placeholder="Zone de traitement - Niveau 2" {...register('localisation')} />
        {errors.localisation && <p className="text-xs text-red-600">{errors.localisation.message}</p>}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="marque">Marque</Label>
          <Input id="marque" placeholder="Grundfos, Wilo..." {...register('marque')} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="modele">Modèle</Label>
          <Input id="modele" placeholder="CM5-6" {...register('modele')} />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="dateInstallation">Date d'installation</Label>
        <Input id="dateInstallation" type="date" {...register('dateInstallation')} />
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={() => { setIsCreateOpen(false); setIsEditOpen(false); }}>
          Annuler
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Enregistrer
        </Button>
      </DialogFooter>
    </form>
  );

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Équipements</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Inventaire et suivi des équipements de la laverie
          </p>
        </div>
        <Button onClick={handleOpenCreate} className="gap-2">
          <Plus className="h-4 w-4" />
          Nouvel équipement
        </Button>
      </div>

      {/* Statistiques rapides */}
      {pageData && (
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Total', value: pageData.totalElements, color: 'text-[var(--text-primary)]' },
            { label: 'Actifs', value: equipements.filter(e => e.statut === StatutEquipement.ACTIF).length, color: 'text-green-600' },
            { label: 'En panne', value: equipements.filter(e => e.statut === StatutEquipement.EN_PANNE).length, color: 'text-red-600' },
          ].map((stat) => (
            <Card key={stat.label}>
              <CardContent className="p-4 text-center">
                <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
                <p className="text-xs text-[var(--text-secondary)] mt-1">{stat.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Filtres */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
          <Input
            placeholder="Rechercher un équipement..."
            value={searchInput}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select
          value={filters.statut ?? 'all'}
          onValueChange={(value) =>
            setFilters((prev) => ({
              ...prev,
              statut: value === 'all' ? undefined : (value as StatutEquipement),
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
            {Object.entries(StatutEquipementLabels).map(([value, label]) => (
              <SelectItem key={value} value={value}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={filters.categorie ?? 'all'}
          onValueChange={(value) =>
            setFilters((prev) => ({ ...prev, categorie: value === 'all' ? undefined : value, page: 0 }))
          }
        >
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Catégorie" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes catégories</SelectItem>
            {CATEGORIES_EQUIPEMENTS.map((cat) => (
              <SelectItem key={cat} value={cat}>{cat}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Grille des équipements */}
      {isLoading ? (
        <div className="flex items-center justify-center h-48">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : equipements.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-48 text-center rounded-lg border border-dashed">
          <Factory className="h-12 w-12 text-[var(--text-muted)] mb-3" />
          <p className="text-[var(--text-secondary)] font-medium">Aucun équipement trouvé</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {equipements.map((equipement) => (
            <EquipementCard
              key={equipement.id}
              equipement={equipement}
              onEdit={handleOpenEdit}
              onDelete={handleOpenDelete}
              onQrCode={handleOpenQrCode}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setFilters((prev) => ({ ...prev, page: currentPage - 1 }))}
            disabled={currentPage === 0}
          >
            Précédent
          </Button>
          <span className="text-sm text-muted-foreground">
            {currentPage + 1} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setFilters((prev) => ({ ...prev, page: currentPage + 1 }))}
            disabled={currentPage >= totalPages - 1}
          >
            Suivant
          </Button>
        </div>
      )}

      {/* Modal de création */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Nouvel équipement</DialogTitle>
            <DialogDescription>Ajouter un équipement à l'inventaire</DialogDescription>
          </DialogHeader>
          <EquipementForm onSubmit={onCreateSubmit} isSubmitting={createMutation.isPending} />
        </DialogContent>
      </Dialog>

      {/* Modal d'édition */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Modifier l'équipement</DialogTitle>
            <DialogDescription>{selectedEquipement?.reference} — {selectedEquipement?.nom}</DialogDescription>
          </DialogHeader>
          <EquipementForm onSubmit={onEditSubmit} isSubmitting={updateMutation.isPending} />
        </DialogContent>
      </Dialog>

      {/* Modal QR Code */}
      <Dialog open={isQrOpen} onOpenChange={setIsQrOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>QR Code — {selectedEquipement?.reference}</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center gap-4 py-4">
            {selectedEquipement && (
              <QrCodeImage
                value={selectedEquipement.qrCode ?? `OCP-GMAO-${selectedEquipement.reference}`}
                size={192}
              />
            )}
            <div className="text-center">
              <p className="font-medium">{selectedEquipement?.nom}</p>
              <p className="text-sm text-[var(--text-secondary)]">
                {selectedEquipement?.qrCode ?? `OCP-GMAO-${selectedEquipement?.reference}`}
              </p>
              <Badge variant="secondary" className="mt-2">{selectedEquipement?.categorie}</Badge>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal de confirmation de suppression */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Confirmer la suppression</DialogTitle>
            <DialogDescription>
              Supprimer l'équipement{' '}
              <span className="font-medium">"{selectedEquipement?.nom}"</span> ({selectedEquipement?.reference}) ?
              Cette action est irréversible.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteOpen(false)}>Annuler</Button>
            <Button variant="destructive" onClick={handleConfirmDelete} disabled={deleteMutation.isPending}>
              {deleteMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Supprimer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default EquipementsPage;
