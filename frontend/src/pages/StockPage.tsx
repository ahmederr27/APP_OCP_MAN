// Page de gestion du stock de pièces de rechange
import { useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { Role } from '@/types/auth';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Plus,
  Search,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Package,
  Loader2,
  Edit,
  Trash2,
  Download,
  Filter,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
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
  usePieces,
  useAlertesStock,
  useCreatePiece,
  useUpdatePiece,
  useDeletePiece,
  useEntreeStock,
  useSortieStock,
} from '@/hooks/useStock';
import { CATEGORIES_PIECES, type PieceRechange, type StockFilters } from '@/types/stock';
import { formatPrix, isStockCritique, cn } from '@/lib/utils';
import * as stockApi from '@/api/stock.api';
import toast from 'react-hot-toast';
import { downloadBlob } from '@/lib/utils';

// Schéma pour la création/édition d'une pièce
const pieceSchema = z.object({
  reference: z.string().min(2, 'La référence est requise'),
  designation: z.string().min(3, 'La désignation est requise'),
  categorie: z.string().min(1, 'La catégorie est requise'),
  quantiteStock: z.coerce.number().min(0, 'La quantité doit être positive'),
  seuilMinimum: z.coerce.number().min(0, 'Le seuil doit être positif'),
  unite: z.string().min(1, 'L\'unité est requise'),
  prixUnitaire: z.coerce.number().min(0, 'Le prix doit être positif'),
  fournisseurId: z.string().optional(),
});

type PieceFormData = z.infer<typeof pieceSchema>;

// Schéma pour les mouvements de stock
const mouvementSchema = z.object({
  quantite: z.coerce.number().min(1, 'La quantité doit être supérieure à 0'),
  motif: z.string().min(3, 'Le motif est requis'),
});

type MouvementFormData = z.infer<typeof mouvementSchema>;

const StockPage: React.FC = () => {
  // Récupération du rôle de l'utilisateur connecté pour le contrôle d'accès
  const { user } = useAuthStore();
  const role = user?.role;

  // Droits selon le rôle :
  // TECHNICIEN = sortie de stock uniquement (déclarer pièces utilisées)
  // RESPONSABLE = lecture seule
  // INGENIEUR / ADMIN = CRUD complet
  const peutCreer = role === Role.ADMIN || role === Role.INGENIEUR;
  const peutModifier = role === Role.ADMIN || role === Role.INGENIEUR;
  const peutSupprimer = role === Role.ADMIN;
  const peutEntreeStock = role === Role.ADMIN || role === Role.INGENIEUR;
  const peutSortieStock =
    role === Role.ADMIN || role === Role.INGENIEUR || role === Role.TECHNICIEN;
  const peutExporter = role === Role.ADMIN || role === Role.RESPONSABLE || role === Role.INGENIEUR;

  const [filters, setFilters] = useState<StockFilters>({ page: 0, size: 15 });
  const [searchInput, setSearchInput] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isEntreeOpen, setIsEntreeOpen] = useState(false);
  const [isSortieOpen, setIsSortieOpen] = useState(false);
  const [selectedPiece, setSelectedPiece] = useState<PieceRechange | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const { data: pageData, isLoading } = usePieces(filters);
  const { data: alertes = [] } = useAlertesStock();
  const createMutation = useCreatePiece();
  const updateMutation = useUpdatePiece();
  const deleteMutation = useDeletePiece();
  const entreeMutation = useEntreeStock();
  const sortieMutation = useSortieStock();

  const pieceForm = useForm<PieceFormData>({
    resolver: zodResolver(pieceSchema),
    defaultValues: { unite: 'unité', quantiteStock: 0, seuilMinimum: 5, prixUnitaire: 0 },
  });

  const mouvementForm = useForm<MouvementFormData>({
    resolver: zodResolver(mouvementSchema),
    defaultValues: { quantite: 1, motif: '' },
  });

  const handleSearch = (value: string) => {
    setSearchInput(value);
    setFilters((prev) => ({ ...prev, search: value || undefined, page: 0 }));
  };

  const handleOpenCreate = () => {
    pieceForm.reset({ unite: 'unité', quantiteStock: 0, seuilMinimum: 5, prixUnitaire: 0 });
    setIsCreateOpen(true);
  };

  const handleOpenEdit = (piece: PieceRechange) => {
    setSelectedPiece(piece);
    pieceForm.reset({
      reference: piece.reference,
      designation: piece.designation,
      categorie: piece.categorie,
      quantiteStock: piece.quantiteStock,
      seuilMinimum: piece.seuilMinimum,
      unite: piece.unite,
      prixUnitaire: piece.prixUnitaire,
      fournisseurId: piece.fournisseur?.id,
    });
    setIsEditOpen(true);
  };

  const handleOpenEntree = (piece: PieceRechange) => {
    setSelectedPiece(piece);
    mouvementForm.reset({ quantite: 1, motif: '' });
    setIsEntreeOpen(true);
  };

  const handleOpenSortie = (piece: PieceRechange) => {
    setSelectedPiece(piece);
    mouvementForm.reset({ quantite: 1, motif: '' });
    setIsSortieOpen(true);
  };

  const onCreateSubmit = (data: PieceFormData) => {
    createMutation.mutate(data, { onSuccess: () => { setIsCreateOpen(false); pieceForm.reset(); } });
  };

  const onEditSubmit = (data: PieceFormData) => {
    if (!selectedPiece) return;
    updateMutation.mutate({ id: selectedPiece.id, data }, { onSuccess: () => setIsEditOpen(false) });
  };

  const onEntreeSubmit = (data: MouvementFormData) => {
    if (!selectedPiece) return;
    entreeMutation.mutate(
      { pieceId: selectedPiece.id, ...data },
      { onSuccess: () => setIsEntreeOpen(false) },
    );
  };

  const onSortieSubmit = (data: MouvementFormData) => {
    if (!selectedPiece) return;
    sortieMutation.mutate(
      { pieceId: selectedPiece.id, ...data },
      { onSuccess: () => setIsSortieOpen(false) },
    );
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const blob = await stockApi.exportStockExcel();
      downloadBlob(blob, `stock-pieces-${new Date().toISOString().split('T')[0]}.xlsx`);
      toast.success('Export Excel réussi');
    } catch {
      toast.error('Erreur lors de l\'export');
    } finally {
      setIsExporting(false);
    }
  };

  const pieces = pageData?.content ?? [];
  const totalPages = pageData?.totalPages ?? 0;
  const currentPage = filters.page ?? 0;

  return (
    <div className="space-y-6">
      {/* ── En-tête ── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Stock & Pièces de rechange
          </h1>
          <p className="text-sm text-slate-500 mt-1 font-medium">
            Gestion de l'inventaire et des mouvements de stock
          </p>
        </div>
        <div className="flex gap-2">
          {/* Export Excel — ADMIN, RESPONSABLE et INGENIEUR uniquement */}
          {peutExporter && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleExport}
              disabled={isExporting}
              className="border-slate-200 hover:bg-slate-50 rounded-lg font-medium"
            >
              {isExporting ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#00843D]" />
              ) : (
                <Download className="mr-2 h-4 w-4" />
              )}
              Export Excel
            </Button>
          )}
          {/* Nouvelle pièce — ADMIN et INGENIEUR uniquement */}
          {peutCreer && (
            <Button
              onClick={handleOpenCreate}
              className="gap-2 bg-[#00843D] hover:bg-[#006B31] text-white font-medium shadow-sm rounded-lg px-4"
            >
              <Plus className="h-4 w-4" />
              Nouvelle pièce
            </Button>
          )}
        </div>
      </div>

      {/* ── Alertes de stock critique ── */}
      {alertes.length > 0 && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="h-4 w-4 text-red-600 flex-shrink-0" />
            <p className="text-sm font-semibold text-red-700">
              {alertes.length} alerte{alertes.length > 1 ? 's' : ''} de stock critique
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {alertes.slice(0, 6).map((alerte) => (
              <Badge key={alerte.pieceId} variant="destructive" className="text-xs font-medium">
                {alerte.reference} — {alerte.quantiteStock}/{alerte.seuilMinimum} {alerte.designation}
              </Badge>
            ))}
            {alertes.length > 6 && (
              <Badge variant="outline" className="text-xs border-red-300 text-red-600 font-semibold">
                +{alertes.length - 6} autres
              </Badge>
            )}
          </div>
        </div>
      )}

      {/* ── Filtres ── */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Rechercher une pièce..."
            value={searchInput}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-9 border-slate-200 focus:border-[#00843D] focus:ring-[#00843D]/15"
          />
        </div>
        <Select
          value={filters.categorie ?? 'all'}
          onValueChange={(value) =>
            setFilters((prev) => ({ ...prev, categorie: value === 'all' ? undefined : value, page: 0 }))
          }
        >
          <SelectTrigger className="w-full sm:w-44 border-slate-200">
            <Filter className="mr-2 h-3.5 w-3.5 text-slate-400" />
            <SelectValue placeholder="Catégorie" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes catégories</SelectItem>
            {CATEGORIES_PIECES.map((cat) => (
              <SelectItem key={cat} value={cat}>{cat}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={String(filters.stockCritique ?? 'all')}
          onValueChange={(value) =>
            setFilters((prev) => ({
              ...prev,
              stockCritique: value === 'all' ? undefined : value === 'true',
              page: 0,
            }))
          }
        >
          <SelectTrigger className="w-full sm:w-44 border-slate-200">
            <SelectValue placeholder="Stock" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tout le stock</SelectItem>
            <SelectItem value="true">Stock critique</SelectItem>
            <SelectItem value="false">Stock normal</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* ── Tableau du stock ── */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center justify-between">
            <span>Inventaire des pièces</span>
            {pageData && (
              <span className="text-sm font-normal text-slate-500">
                {pageData.totalElements} référence{pageData.totalElements > 1 ? 's' : ''}
              </span>
            )}
          </CardTitle>
          <CardDescription>Cliquez sur + ou - pour saisir des mouvements</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center h-48">
              <Loader2 className="h-6 w-6 animate-spin text-[#00843D]" />
            </div>
          ) : pieces.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48">
              <Package className="h-12 w-12 text-gray-300 mb-3" />
              <p className="text-gray-500">Aucune pièce trouvée</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Référence</TableHead>
                  <TableHead>Désignation</TableHead>
                  <TableHead>Catégorie</TableHead>
                  <TableHead className="text-center">Quantité</TableHead>
                  <TableHead className="text-center">Seuil min.</TableHead>
                  <TableHead>Unité</TableHead>
                  <TableHead className="text-right">Prix unit.</TableHead>
                  <TableHead>Fournisseur</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pieces.map((piece) => {
                  const critique = isStockCritique(piece.quantiteStock, piece.seuilMinimum);
                  return (
                    <TableRow key={piece.id} className={critique ? 'bg-red-50/50' : ''}>
                      <TableCell className="font-mono text-sm font-medium">
                        {piece.reference}
                      </TableCell>
                      <TableCell className="max-w-[200px]">
                        <p className="truncate text-sm">{piece.designation}</p>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="text-xs">{piece.categorie}</Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <span
                          className={cn(
                            'font-bold',
                            critique ? 'text-red-600' : 'text-gray-900',
                          )}
                        >
                          {piece.quantiteStock}
                        </span>
                        {critique && (
                          <AlertTriangle className="inline-block ml-1.5 h-4 w-4 text-red-500" />
                        )}
                      </TableCell>
                      <TableCell className="text-center text-gray-500">
                        {piece.seuilMinimum}
                      </TableCell>
                      <TableCell className="text-gray-600 text-sm">{piece.unite}</TableCell>
                      <TableCell className="text-right font-medium text-sm">
                        {formatPrix(piece.prixUnitaire)}
                      </TableCell>
                      <TableCell className="text-sm text-gray-500">
                        {piece.fournisseur?.nom ?? '—'}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-1">
                          {/* Entrée stock — ADMIN et INGENIEUR uniquement */}
                          {peutEntreeStock && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-green-600 hover:text-green-700 hover:bg-green-50"
                              onClick={() => handleOpenEntree(piece)}
                              title="Entrée stock"
                            >
                              <TrendingUp className="h-4 w-4" />
                            </Button>
                          )}
                          {/* Sortie stock — ADMIN, INGENIEUR et TECHNICIEN */}
                          {peutSortieStock && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-orange-600 hover:text-orange-700 hover:bg-orange-50"
                              onClick={() => handleOpenSortie(piece)}
                              title="Sortie stock"
                            >
                              <TrendingDown className="h-4 w-4" />
                            </Button>
                          )}
                          {/* Modifier — ADMIN et INGENIEUR uniquement */}
                          {peutModifier && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              onClick={() => handleOpenEdit(piece)}
                              title="Modifier"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                          )}
                          {/* Supprimer — ADMIN uniquement */}
                          {peutSupprimer && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-red-500 hover:text-red-700 hover:bg-red-50"
                              onClick={() => { setSelectedPiece(piece); setIsDeleteOpen(true); }}
                              title="Supprimer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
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
                Précédent
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setFilters((prev) => ({ ...prev, page: currentPage + 1 }))}
                disabled={currentPage >= totalPages - 1}
              >
                Suivant
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Modal création pièce */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Nouvelle pièce de rechange</DialogTitle>
            <DialogDescription>Ajouter une référence à l'inventaire</DialogDescription>
          </DialogHeader>
          <form onSubmit={pieceForm.handleSubmit(onCreateSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="reference">Référence *</Label>
                <Input id="reference" placeholder="SKF-6205" {...pieceForm.register('reference')} />
                {pieceForm.formState.errors.reference && (
                  <p className="text-xs text-red-600">{pieceForm.formState.errors.reference.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label>Catégorie *</Label>
                <Select
                  value={pieceForm.watch('categorie')}
                  onValueChange={(v) => pieceForm.setValue('categorie', v)}
                >
                  <SelectTrigger><SelectValue placeholder="Sélectionner..." /></SelectTrigger>
                  <SelectContent>
                    {CATEGORIES_PIECES.map((cat) => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="designation">Désignation *</Label>
              <Input id="designation" placeholder="Roulement à billes SKF 6205" {...pieceForm.register('designation')} />
              {pieceForm.formState.errors.designation && (
                <p className="text-xs text-red-600">{pieceForm.formState.errors.designation.message}</p>
              )}
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="quantiteStock">Quantité *</Label>
                <Input id="quantiteStock" type="number" min="0" {...pieceForm.register('quantiteStock')} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="seuilMinimum">Seuil min. *</Label>
                <Input id="seuilMinimum" type="number" min="0" {...pieceForm.register('seuilMinimum')} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="unite">Unité *</Label>
                <Input id="unite" placeholder="unité, kg, m..." {...pieceForm.register('unite')} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prixUnitaire">Prix unitaire (MAD) *</Label>
              <Input id="prixUnitaire" type="number" min="0" step="0.01" {...pieceForm.register('prixUnitaire')} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>Annuler</Button>
              <Button type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Créer
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal édition pièce */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Modifier la pièce</DialogTitle>
            <DialogDescription>{selectedPiece?.reference} — {selectedPiece?.designation}</DialogDescription>
          </DialogHeader>
          <form onSubmit={pieceForm.handleSubmit(onEditSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="edit-designation">Désignation *</Label>
              <Input id="edit-designation" {...pieceForm.register('designation')} />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="edit-quantite">Quantité</Label>
                <Input id="edit-quantite" type="number" min="0" {...pieceForm.register('quantiteStock')} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-seuil">Seuil min.</Label>
                <Input id="edit-seuil" type="number" min="0" {...pieceForm.register('seuilMinimum')} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-prix">Prix (MAD)</Label>
                <Input id="edit-prix" type="number" min="0" step="0.01" {...pieceForm.register('prixUnitaire')} />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsEditOpen(false)}>Annuler</Button>
              <Button type="submit" disabled={updateMutation.isPending}>
                {updateMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Enregistrer
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal entrée stock */}
      <Dialog open={isEntreeOpen} onOpenChange={setIsEntreeOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-green-700">Entrée de stock</DialogTitle>
            <DialogDescription>
              {selectedPiece?.designation} — Stock actuel : <strong>{selectedPiece?.quantiteStock} {selectedPiece?.unite}</strong>
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={mouvementForm.handleSubmit(onEntreeSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="entree-quantite">Quantité à ajouter *</Label>
              <Input id="entree-quantite" type="number" min="1" {...mouvementForm.register('quantite')} />
              {mouvementForm.formState.errors.quantite && (
                <p className="text-xs text-red-600">{mouvementForm.formState.errors.quantite.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="entree-motif">Motif *</Label>
              <Input id="entree-motif" placeholder="Réception commande fournisseur..." {...mouvementForm.register('motif')} />
              {mouvementForm.formState.errors.motif && (
                <p className="text-xs text-red-600">{mouvementForm.formState.errors.motif.message}</p>
              )}
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsEntreeOpen(false)}>Annuler</Button>
              <Button type="submit" className="bg-green-600 hover:bg-green-700" disabled={entreeMutation.isPending}>
                {entreeMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Valider l'entrée
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal sortie stock */}
      <Dialog open={isSortieOpen} onOpenChange={setIsSortieOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-orange-700">Sortie de stock</DialogTitle>
            <DialogDescription>
              {selectedPiece?.designation} — Stock actuel : <strong>{selectedPiece?.quantiteStock} {selectedPiece?.unite}</strong>
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={mouvementForm.handleSubmit(onSortieSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="sortie-quantite">Quantité à retirer *</Label>
              <Input
                id="sortie-quantite"
                type="number"
                min="1"
                max={selectedPiece?.quantiteStock}
                {...mouvementForm.register('quantite')}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sortie-motif">Motif *</Label>
              <Input id="sortie-motif" placeholder="Utilisation pour intervention..." {...mouvementForm.register('motif')} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsSortieOpen(false)}>Annuler</Button>
              <Button type="submit" className="bg-orange-600 hover:bg-orange-700" disabled={sortieMutation.isPending}>
                {sortieMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Valider la sortie
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal de suppression */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Confirmer la suppression</DialogTitle>
            <DialogDescription>
              Supprimer la pièce <span className="font-medium">"{selectedPiece?.designation}"</span> ({selectedPiece?.reference}) ?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteOpen(false)}>Annuler</Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (!selectedPiece) return;
                deleteMutation.mutate(selectedPiece.id, {
                  onSuccess: () => { setIsDeleteOpen(false); setSelectedPiece(null); },
                });
              }}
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

export default StockPage;
