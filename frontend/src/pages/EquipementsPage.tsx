// Page de gestion des équipements avec grille de cartes et scanner QR
import { useState, useCallback, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { useAuthStore } from '@/store/authStore';
import { Role } from '@/types/auth';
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
  // Droits RBAC transmis depuis la page parente
  peutModifier: boolean;
  peutSupprimer: boolean;
}

const EquipementCard: React.FC<EquipementCardProps> = ({
  equipement,
  onEdit,
  onDelete,
  onQrCode,
  peutModifier,
  peutSupprimer,
}) => {
  // Couleur de fond selon le statut
  const headerColors: Record<StatutEquipement, string> = {
    [StatutEquipement.ACTIF]: 'bg-green-50 border-green-200',
    [StatutEquipement.EN_PANNE]: 'bg-red-50 border-red-200',
    [StatutEquipement.MAINTENANCE]: 'bg-amber-50 border-amber-200',
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-card hover:shadow-card-hover transition-all duration-200 hover:-translate-y-0.5 overflow-hidden">
      {/* En-tête coloré selon le statut */}
      <div className={cn('px-4 py-3 border-b', headerColors[equipement.statut])}>
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-slate-900 truncate text-sm">{equipement.nom}</h3>
            <p className="text-xs text-slate-500 font-mono mt-0.5 font-medium">{equipement.reference}</p>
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
      </div>

      {/* Corps de la carte */}
      <div className="p-4 space-y-2">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <Tag className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          <span className="font-medium">{equipement.categorie}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          <span className="truncate">{equipement.localisation}</span>
        </div>
        {equipement.marque && (
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Factory className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span>
              {equipement.marque}
              {equipement.modele && ` — ${equipement.modele}`}
            </span>
          </div>
        )}
        {equipement.dateInstallation && (
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span>Installé le {formatDate(equipement.dateInstallation)}</span>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-1 pt-2 border-t border-slate-100">
          {/* Bouton QR Code — visible par tous */}
          <Button
            variant="ghost"
            size="sm"
            className="h-8 gap-1.5 text-xs text-slate-500 hover:bg-slate-100 hover:text-slate-700 rounded-lg"
            onClick={() => onQrCode(equipement)}
          >
            <QrCode className="h-3.5 w-3.5" />
            QR
          </Button>
          {/* Bouton modifier — ADMIN et INGENIEUR uniquement */}
          {peutModifier && (
            <Button
              variant="ghost"
              size="sm"
              className="h-8 rounded-lg text-slate-500 hover:bg-blue-50 hover:text-blue-600"
              onClick={() => onEdit(equipement)}
            >
              <Edit className="h-3.5 w-3.5" />
            </Button>
          )}
          {/* Bouton supprimer — ADMIN uniquement */}
          {peutSupprimer && (
            <Button
              variant="ghost"
              size="sm"
              className="h-8 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600"
              onClick={() => onDelete(equipement)}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

const EquipementsPage: React.FC = () => {
  // Récupération du rôle de l'utilisateur connecté pour le contrôle d'accès
  const { user } = useAuthStore();
  const role = user?.role;

  // Droits selon le rôle : RESPONSABLE et TECHNICIEN = lecture seule
  const peutCreer = role === Role.ADMIN || role === Role.INGENIEUR;
  const peutModifier = role === Role.ADMIN || role === Role.INGENIEUR;
  const peutSupprimer = role === Role.ADMIN;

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
  // Formulaire partagé création/édition — avec le design system OCP
  const EquipementForm = ({ onSubmit, isSubmitting }: {
    onSubmit: (data: EquipementFormData) => void;
    isSubmitting: boolean;
  }) => (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700" htmlFor="nom">Nom *</Label>
          <Input id="nom" placeholder="Pompe centrifuge PC-01" {...register('nom')}
            className="border-slate-200 focus:border-[#00843D] focus:ring-[#00843D]/15" />
          {errors.nom && <p className="text-xs text-red-500 font-medium">{errors.nom.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700" htmlFor="reference">Référence *</Label>
          <Input id="reference" placeholder="PC-01" {...register('reference')}
            className="border-slate-200 focus:border-[#00843D] focus:ring-[#00843D]/15" />
          {errors.reference && <p className="text-xs text-red-500 font-medium">{errors.reference.message}</p>}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700">Catégorie *</Label>
          <Select
            value={watch('categorie')}
            onValueChange={(v) => setValue('categorie', v)}
          >
            <SelectTrigger className="border-slate-200">
              <SelectValue placeholder="Sélectionner..." />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES_EQUIPEMENTS.map((cat) => (
                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.categorie && <p className="text-xs text-red-500 font-medium">{errors.categorie.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700">Statut *</Label>
          <Select
            value={watch('statut')}
            onValueChange={(v) => setValue('statut', v as StatutEquipement)}
          >
            <SelectTrigger className="border-slate-200"><SelectValue /></SelectTrigger>
            <SelectContent>
              {Object.entries(StatutEquipementLabels).map(([value, label]) => (
                <SelectItem key={value} value={value}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-1.5">
        <Label className="text-sm font-medium text-slate-700" htmlFor="localisation">Localisation *</Label>
        <Input id="localisation" placeholder="Zone de traitement - Niveau 2" {...register('localisation')}
          className="border-slate-200 focus:border-[#00843D] focus:ring-[#00843D]/15" />
        {errors.localisation && <p className="text-xs text-red-500 font-medium">{errors.localisation.message}</p>}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700" htmlFor="marque">Marque</Label>
          <Input id="marque" placeholder="Grundfos, Wilo..." {...register('marque')}
            className="border-slate-200 focus:border-[#00843D] focus:ring-[#00843D]/15" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-slate-700" htmlFor="modele">Modèle</Label>
          <Input id="modele" placeholder="CM5-6" {...register('modele')}
            className="border-slate-200 focus:border-[#00843D] focus:ring-[#00843D]/15" />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label className="text-sm font-medium text-slate-700" htmlFor="dateInstallation">Date d'installation</Label>
        <Input id="dateInstallation" type="date" {...register('dateInstallation')}
          className="border-slate-200 focus:border-[#00843D] focus:ring-[#00843D]/15" />
      </div>
      <DialogFooter className="gap-2">
        <Button type="button" variant="outline" onClick={() => { setIsCreateOpen(false); setIsEditOpen(false); }}
          className="border-slate-200 hover:bg-slate-50 rounded-lg">
          Annuler
        </Button>
        <Button type="submit" disabled={isSubmitting}
          className="bg-[#00843D] hover:bg-[#006B31] text-white rounded-lg">
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Enregistrer
        </Button>
      </DialogFooter>
    </form>
  );

  return (
    <div className="space-y-6">
      {/* ── En-tête ── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Équipements</h1>
          <p className="text-sm text-slate-500 mt-1 font-medium">
            Inventaire et suivi des équipements de la laverie
          </p>
        </div>
        {/* Bouton visible uniquement pour ADMIN et INGENIEUR */}
        {peutCreer && (
          <Button
            onClick={handleOpenCreate}
            className="gap-2 bg-[#00843D] hover:bg-[#006B31] text-white font-medium shadow-sm rounded-lg px-4"
          >
            <Plus className="h-4 w-4" />
            Nouvel équipement
          </Button>
        )}
      </div>

      {/* ── Statistiques rapides ── */}
      {pageData && (
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Total équipements', value: pageData.totalElements, colorVal: 'text-slate-900', colorBg: 'bg-slate-50', colorBorder: 'border-slate-200' },
            { label: 'Actifs', value: equipements.filter(e => e.statut === StatutEquipement.ACTIF).length, colorVal: 'text-green-700', colorBg: 'bg-green-50', colorBorder: 'border-green-200' },
            { label: 'En panne', value: equipements.filter(e => e.statut === StatutEquipement.EN_PANNE).length, colorVal: 'text-red-600', colorBg: 'bg-red-50', colorBorder: 'border-red-200' },
          ].map((stat) => (
            <div key={stat.label} className={`rounded-xl border ${stat.colorBorder} ${stat.colorBg} p-4 text-center shadow-card`}>
              <p className={`text-2xl font-bold ${stat.colorVal}`}>{stat.value}</p>
              <p className="text-xs text-slate-500 mt-1 font-medium uppercase tracking-wider">{stat.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* ── Filtres ── */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Rechercher un équipement..."
            value={searchInput}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-9 border-slate-200 focus:border-[#00843D] focus:ring-[#00843D]/15"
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
          <SelectTrigger className="w-full sm:w-44 border-slate-200">
            <Filter className="mr-2 h-3.5 w-3.5 text-slate-400" />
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
          <SelectTrigger className="w-full sm:w-48 border-slate-200">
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

      {/* ── Grille des équipements ── */}
      {isLoading ? (
        <div className="flex items-center justify-center h-48">
          <Loader2 className="h-6 w-6 animate-spin text-[#00843D]" />
        </div>
      ) : equipements.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-48 text-center rounded-xl border border-dashed border-slate-200 bg-white">
          <Factory className="h-12 w-12 text-slate-200 mb-3" />
          <p className="text-slate-600 font-semibold">Aucun équipement trouvé</p>
          <p className="text-sm text-slate-400 mt-1">Ajoutez votre premier équipement</p>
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
              peutModifier={peutModifier}
              peutSupprimer={peutSupprimer}
            />
          ))}
        </div>
      )}

      {/* ── Pagination ── */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setFilters((prev) => ({ ...prev, page: currentPage - 1 }))}
            disabled={currentPage === 0}
            className="border-slate-200 hover:bg-slate-50 rounded-lg"
          >
            Précédent
          </Button>
          <span className="text-sm text-slate-500 font-medium px-2">
            {currentPage + 1} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setFilters((prev) => ({ ...prev, page: currentPage + 1 }))}
            disabled={currentPage >= totalPages - 1}
            className="border-slate-200 hover:bg-slate-50 rounded-lg"
          >
            Suivant
          </Button>
        </div>
      )}

      {/* ── Modal de création ── */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-lg rounded-xl">
          <DialogHeader>
            <DialogTitle className="text-slate-900">Nouvel équipement</DialogTitle>
            <DialogDescription className="text-slate-500">Ajouter un équipement à l'inventaire</DialogDescription>
          </DialogHeader>
          <EquipementForm onSubmit={onCreateSubmit} isSubmitting={createMutation.isPending} />
        </DialogContent>
      </Dialog>

      {/* ── Modal d'édition ── */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-lg rounded-xl">
          <DialogHeader>
            <DialogTitle className="text-slate-900">Modifier l'équipement</DialogTitle>
            <DialogDescription className="text-slate-500">{selectedEquipement?.reference} — {selectedEquipement?.nom}</DialogDescription>
          </DialogHeader>
          <EquipementForm onSubmit={onEditSubmit} isSubmitting={updateMutation.isPending} />
        </DialogContent>
      </Dialog>

      {/* ── Modal QR Code ── */}
      <Dialog open={isQrOpen} onOpenChange={setIsQrOpen}>
        <DialogContent className="max-w-sm rounded-xl">
          <DialogHeader>
            <DialogTitle className="text-slate-900">QR Code — {selectedEquipement?.reference}</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center gap-4 py-4">
            {selectedEquipement && (
              <QrCodeImage
                value={selectedEquipement.qrCode ?? `OCP-GMAO-${selectedEquipement.reference}`}
                size={192}
              />
            )}
            <div className="text-center">
              <p className="font-semibold text-slate-900">{selectedEquipement?.nom}</p>
              <p className="text-sm text-slate-500 mt-1 font-mono">
                {selectedEquipement?.qrCode ?? `OCP-GMAO-${selectedEquipement?.reference}`}
              </p>
              <Badge variant="secondary" className="mt-2 bg-[#E8F5EE] text-[#00843D] border-[#00843D]/20">
                {selectedEquipement?.categorie}
              </Badge>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* ── Modal de confirmation de suppression ── */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent className="max-w-sm rounded-xl">
          <DialogHeader>
            <DialogTitle className="text-slate-900">Confirmer la suppression</DialogTitle>
            <DialogDescription className="text-slate-500">
              Supprimer l'équipement{' '}
              <span className="font-semibold text-slate-700">"{selectedEquipement?.nom}"</span>{' '}
              ({selectedEquipement?.reference}) ? Cette action est irréversible.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setIsDeleteOpen(false)} className="border-slate-200 hover:bg-slate-50 rounded-lg">
              Annuler
            </Button>
            <Button variant="destructive" onClick={handleConfirmDelete} disabled={deleteMutation.isPending} className="rounded-lg">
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
