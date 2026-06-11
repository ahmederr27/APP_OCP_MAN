// Page de gestion des utilisateurs — accessible uniquement aux ADMIN
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  Users,
  Plus,
  Edit,
  Trash2,
  UserCheck,
  UserX,
  Search,
  AlertTriangle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import axiosInstance from '@/api/axios';
import { useAuth } from '@/hooks/useAuth';
import { MOCK_USERS } from '@/lib/mockData';
import { cn, getInitiales, formatDate, withMockFallback } from '@/lib/utils';
import { Role, RoleLabels } from '@/types/auth';
import type { User } from '@/types/auth';
import type { PageResponse } from '@/types/common';

// ----- Couleurs des badges de rôle -----
const roleBadgeClasses: Record<Role, string> = {
  [Role.ADMIN]:       'bg-red-100 text-red-800 border-red-300',
  [Role.RESPONSABLE]: 'bg-violet-100 text-violet-800 border-violet-300',
  [Role.INGENIEUR]:   'bg-blue-100 text-blue-800 border-blue-300',
  [Role.TECHNICIEN]:  'bg-green-100 text-green-800 border-green-300',
};

// Couleur de fond d'avatar selon le rôle
const roleAvatarBg: Record<Role, string> = {
  [Role.ADMIN]:       'bg-red-600',
  [Role.RESPONSABLE]: 'bg-violet-600',
  [Role.INGENIEUR]:   'bg-blue-600',
  [Role.TECHNICIEN]:  'bg-green-600',
};

// ----- Données mock des utilisateurs -----
const MOCK_USERS_LIST: User[] = Object.values(MOCK_USERS).map((entry) => entry.user);

// ----- Appel API pour récupérer la liste des utilisateurs -----
const fetchUtilisateurs = async (): Promise<PageResponse<User>> => {
  return withMockFallback(async () => {
    const reponse = await axiosInstance.get<{ data: PageResponse<User> }>('/users');
    return reponse.data.data;
  }, {
    content: MOCK_USERS_LIST,
    totalElements: MOCK_USERS_LIST.length,
    totalPages: 1,
    size: 20,
    number: 0,
    first: true,
    last: true,
    empty: false,
  });
};

// ----- Schéma Zod pour créer / modifier un utilisateur -----
const schemaUtilisateur = z.object({
  prenom: z.string().min(2, 'Minimum 2 caractères').max(50),
  nom: z.string().min(2, 'Minimum 2 caractères').max(50),
  email: z.string().email('Email invalide'),
  role: z.nativeEnum(Role, { errorMap: () => ({ message: 'Rôle requis' }) }),
  telephone: z
    .string()
    .regex(/^(\+212|0)[5-7]\d{8}$/, 'Numéro marocain invalide')
    .optional()
    .or(z.literal('')),
  motDePasse: z
    .string()
    .min(8, 'Minimum 8 caractères')
    .regex(/[A-Z]/, '1 majuscule requise')
    .regex(/[0-9]/, '1 chiffre requis')
    .regex(/[!@#$%^&*]/, '1 caractère spécial requis')
    .optional()
    .or(z.literal('')),
});

type FormulaireUtilisateur = z.infer<typeof schemaUtilisateur>;

// ----- Formulaire utilisateur (création / modification) -----
interface FormulaireUtilisateurProps {
  valeurDefaut?: Partial<FormulaireUtilisateur>;
  onSoumettre: (donnees: FormulaireUtilisateur) => void;
  enChargement: boolean;
  modeModification?: boolean;
}

const FormulaireUtilisateurComp: React.FC<FormulaireUtilisateurProps> = ({
  valeurDefaut,
  onSoumettre,
  enChargement,
  modeModification = false,
}) => {
  const schema = modeModification
    ? schemaUtilisateur.extend({
        motDePasse: z.string().optional().or(z.literal('')),
      })
    : schemaUtilisateur.extend({
        motDePasse: z
          .string()
          .min(8, 'Minimum 8 caractères')
          .regex(/[A-Z]/, '1 majuscule requise')
          .regex(/[0-9]/, '1 chiffre requis')
          .regex(/[!@#$%^&*]/, '1 caractère spécial requis'),
      });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormulaireUtilisateur>({
    resolver: zodResolver(schema),
    defaultValues: valeurDefaut,
  });

  const roleSelectionne = watch('role');

  return (
    <form onSubmit={handleSubmit(onSoumettre)} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        {/* Prénom */}
        <div className="space-y-1">
          <Label htmlFor="u-prenom">Prénom *</Label>
          <Input
            id="u-prenom"
            placeholder="Prénom"
            className={cn(errors.prenom && 'border-red-500')}
            {...register('prenom')}
          />
          {errors.prenom && <p className="text-xs text-red-500">{errors.prenom.message}</p>}
        </div>

        {/* Nom */}
        <div className="space-y-1">
          <Label htmlFor="u-nom">Nom *</Label>
          <Input
            id="u-nom"
            placeholder="Nom"
            className={cn(errors.nom && 'border-red-500')}
            {...register('nom')}
          />
          {errors.nom && <p className="text-xs text-red-500">{errors.nom.message}</p>}
        </div>
      </div>

      {/* Email */}
      <div className="space-y-1">
        <Label htmlFor="u-email">Email *</Label>
        <Input
          id="u-email"
          type="email"
          placeholder="utilisateur@ocp.ma"
          readOnly={modeModification}
          className={cn(errors.email && 'border-red-500', modeModification && 'bg-gray-50 text-gray-500')}
          {...register('email')}
        />
        {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
      </div>

      {/* Rôle */}
      <div className="space-y-1">
        <Label>Rôle *</Label>
        <Select
          value={roleSelectionne}
          onValueChange={(val) => setValue('role', val as Role)}
        >
          <SelectTrigger className={cn(errors.role && 'border-red-500')}>
            <SelectValue placeholder="Sélectionner un rôle" />
          </SelectTrigger>
          <SelectContent>
            {Object.values(Role).map((r) => (
              <SelectItem key={r} value={r}>
                {RoleLabels[r]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.role && <p className="text-xs text-red-500">{errors.role.message}</p>}
      </div>

      {/* Téléphone */}
      <div className="space-y-1">
        <Label htmlFor="u-tel">Téléphone</Label>
        <Input
          id="u-tel"
          placeholder="+212524000001"
          {...register('telephone')}
        />
      </div>

      {/* Mot de passe */}
      <div className="space-y-1">
        <Label htmlFor="u-mdp">
          {modeModification ? 'Nouveau mot de passe (optionnel)' : 'Mot de passe *'}
        </Label>
        <Input
          id="u-mdp"
          type="password"
          placeholder={modeModification ? 'Laisser vide pour ne pas modifier' : 'Admin123!'}
          className={cn(errors.motDePasse && 'border-red-500')}
          {...register('motDePasse')}
        />
        {errors.motDePasse && <p className="text-xs text-red-500">{errors.motDePasse.message}</p>}
      </div>

      <DialogFooter>
        <Button type="submit" disabled={enChargement}>
          {enChargement ? 'Enregistrement…' : modeModification ? 'Modifier' : 'Créer l\'utilisateur'}
        </Button>
      </DialogFooter>
    </form>
  );
};

// ----- Page principale -----
const UsersPage: React.FC = () => {
  const { isDemoMode } = useAuth();
  const queryClient = useQueryClient();

  const [rechercheTexte, setRechercheTexte] = useState('');
  const [dialogCreer, setDialogCreer] = useState(false);
  const [dialogModifier, setDialogModifier] = useState<User | null>(null);
  const [dialogSupprimer, setDialogSupprimer] = useState<User | null>(null);

  // Chargement de la liste des utilisateurs
  const { data, isLoading, error } = useQuery({
    queryKey: ['utilisateurs'],
    queryFn: fetchUtilisateurs,
    staleTime: 60_000,
  });

  const utilisateurs = data?.content ?? [];

  // Filtre local par recherche texte
  const utilisateursFiltres = utilisateurs.filter((u) => {
    const terme = rechercheTexte.toLowerCase();
    return (
      u.nom.toLowerCase().includes(terme) ||
      u.prenom.toLowerCase().includes(terme) ||
      u.email.toLowerCase().includes(terme)
    );
  });

  // ----- Mutation : créer un utilisateur -----
  const creerMutation = useMutation({
    mutationFn: async (donnees: FormulaireUtilisateur) => {
      if (isDemoMode) throw new Error('DEMO');
      await axiosInstance.post('/users', donnees);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['utilisateurs'] });
      toast.success('Utilisateur créé avec succès');
      setDialogCreer(false);
    },
    onError: (err: Error) => {
      if (err.message === 'DEMO') {
        toast('Mode démo — opération non disponible', { icon: 'ℹ️' });
      } else {
        toast.error('Erreur lors de la création');
      }
      setDialogCreer(false);
    },
  });

  // ----- Mutation : modifier un utilisateur -----
  const modifierMutation = useMutation({
    mutationFn: async ({ id, donnees }: { id: string; donnees: FormulaireUtilisateur }) => {
      if (isDemoMode) throw new Error('DEMO');
      await axiosInstance.put(`/users/${id}`, donnees);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['utilisateurs'] });
      toast.success('Utilisateur modifié avec succès');
      setDialogModifier(null);
    },
    onError: (err: Error) => {
      if (err.message === 'DEMO') {
        toast('Mode démo — opération non disponible', { icon: 'ℹ️' });
      } else {
        toast.error('Erreur lors de la modification');
      }
      setDialogModifier(null);
    },
  });

  // ----- Mutation : toggle actif/inactif -----
  const toggleActifMutation = useMutation({
    mutationFn: async ({ id, actif }: { id: string; actif: boolean }) => {
      if (isDemoMode) throw new Error('DEMO');
      await axiosInstance.patch(`/users/${id}/actif`, { actif });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['utilisateurs'] });
      toast.success('Statut de l\'utilisateur mis à jour');
    },
    onError: (err: Error) => {
      if (err.message === 'DEMO') {
        toast('Mode démo — opération non disponible', { icon: 'ℹ️' });
      } else {
        toast.error('Erreur lors de la mise à jour');
      }
    },
  });

  // ----- Mutation : supprimer un utilisateur -----
  const supprimerMutation = useMutation({
    mutationFn: async (id: string) => {
      if (isDemoMode) throw new Error('DEMO');
      await axiosInstance.delete(`/users/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['utilisateurs'] });
      toast.success('Utilisateur supprimé');
      setDialogSupprimer(null);
    },
    onError: (err: Error) => {
      if (err.message === 'DEMO') {
        toast('Mode démo — opération non disponible', { icon: 'ℹ️' });
      } else {
        toast.error('Erreur lors de la suppression');
      }
      setDialogSupprimer(null);
    },
  });

  return (
    <div className="space-y-6">
      {/* ── En-tête ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl gradient-ocp flex items-center justify-center shadow-sm">
            <Users className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Utilisateurs</h1>
            <p className="text-sm text-slate-500 font-medium">
              {utilisateurs.length} utilisateur{utilisateurs.length > 1 ? 's' : ''} enregistré{utilisateurs.length > 1 ? 's' : ''}
            </p>
          </div>
        </div>

        <Button
          onClick={() => setDialogCreer(true)}
          className="flex items-center gap-2 self-start sm:self-auto bg-[#00843D] hover:bg-[#006B31] text-white font-medium shadow-sm rounded-lg px-4"
        >
          <Plus className="w-4 h-4" />
          Nouvel utilisateur
        </Button>
      </div>

      {/* ── Bannière mode démo ── */}
      {isDemoMode && (
        <div className="flex items-center gap-3 p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-700 text-sm font-medium">
          <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          <span><strong>Mode démo</strong> — les opérations de modification ne sont pas disponibles sans backend.</span>
        </div>
      )}

      {/* ── Barre de recherche ── */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <Input
          placeholder="Rechercher un utilisateur…"
          className="pl-9 border-slate-200 focus:border-[#00843D] focus:ring-[#00843D]/15"
          value={rechercheTexte}
          onChange={(e) => setRechercheTexte(e.target.value)}
        />
      </div>

      {/* ── Erreur ── */}
      {error && (
        <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm font-medium">
          <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          Erreur lors du chargement des utilisateurs.
        </div>
      )}

      {/* ── Tableau des utilisateurs ── */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-card">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50 border-b border-slate-100">
              <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500">Utilisateur</TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500">Email</TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500">Rôle</TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500">Téléphone</TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500">Statut</TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500">Depuis le</TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wider text-slate-500 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading
              ? Array.from({ length: 4 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 7 }).map((__, j) => (
                      <TableCell key={j}>
                        <div className="h-4 bg-slate-100 rounded-lg animate-pulse" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              : utilisateursFiltres.map((utilisateur) => {
                  const role = utilisateur.role as Role;
                  return (
                    <TableRow key={utilisateur.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                      {/* Avatar + Nom */}
                      <TableCell className="py-3.5">
                        <div className="flex items-center gap-3">
                          <div
                            className={cn(
                              'w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 ring-2 ring-white shadow-sm',
                              roleAvatarBg[role],
                            )}
                          >
                            {getInitiales(utilisateur.prenom, utilisateur.nom)}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-slate-900">
                              {utilisateur.prenom} {utilisateur.nom}
                            </p>
                          </div>
                        </div>
                      </TableCell>

                      {/* Email */}
                      <TableCell className="text-sm text-slate-600 font-medium py-3.5">{utilisateur.email}</TableCell>

                      {/* Rôle */}
                      <TableCell className="py-3.5">
                        <Badge className={cn('border text-xs font-semibold', roleBadgeClasses[role])}>
                          {RoleLabels[role]}
                        </Badge>
                      </TableCell>

                      {/* Téléphone */}
                      <TableCell className="text-sm text-slate-600 py-3.5">
                        {utilisateur.telephone ?? <span className="text-slate-400">—</span>}
                      </TableCell>

                      {/* Statut */}
                      <TableCell className="py-3.5">
                        <Badge
                          className={cn(
                            'text-xs border font-semibold',
                            utilisateur.actif
                              ? 'bg-green-100 text-green-800 border-green-300'
                              : 'bg-slate-100 text-slate-600 border-slate-300',
                          )}
                        >
                          {utilisateur.actif ? 'Actif' : 'Inactif'}
                        </Badge>
                      </TableCell>

                      {/* Date création */}
                      <TableCell className="text-sm text-slate-500 py-3.5">
                        {formatDate(utilisateur.createdAt)}
                      </TableCell>

                      {/* Actions */}
                      <TableCell className="text-right py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          {/* Modifier */}
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 rounded-lg hover:bg-blue-50 hover:text-blue-600 text-slate-500"
                            onClick={() => setDialogModifier(utilisateur)}
                            title="Modifier l'utilisateur"
                          >
                            <Edit className="w-4 h-4" />
                          </Button>

                          {/* Activer / Désactiver */}
                          <Button
                            variant="ghost"
                            size="sm"
                            className={cn(
                              'h-8 w-8 p-0 rounded-lg',
                              utilisateur.actif
                                ? 'text-orange-500 hover:text-orange-700 hover:bg-orange-50'
                                : 'text-emerald-600 hover:text-emerald-800 hover:bg-emerald-50',
                            )}
                            onClick={() =>
                              toggleActifMutation.mutate({
                                id: utilisateur.id,
                                actif: !utilisateur.actif,
                              })
                            }
                            title={utilisateur.actif ? 'Désactiver' : 'Activer'}
                          >
                            {utilisateur.actif ? (
                              <UserX className="w-4 h-4" />
                            ) : (
                              <UserCheck className="w-4 h-4" />
                            )}
                          </Button>

                          {/* Supprimer */}
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                            onClick={() => setDialogSupprimer(utilisateur)}
                            title="Supprimer l'utilisateur"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}

            {!isLoading && utilisateursFiltres.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-12 text-slate-400 text-sm font-medium">
                  Aucun utilisateur trouvé
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Dialog — Créer un utilisateur */}
      <Dialog open={dialogCreer} onOpenChange={setDialogCreer}>
        <DialogContent className="sm:max-w-md rounded-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-slate-900">
              <Plus className="w-5 h-5 text-[#00843D]" />
              Nouvel utilisateur
            </DialogTitle>
            <DialogDescription className="text-slate-500">
              Remplissez les informations pour créer un nouveau compte utilisateur.
            </DialogDescription>
          </DialogHeader>
          <FormulaireUtilisateurComp
            onSoumettre={(donnees) => creerMutation.mutate(donnees)}
            enChargement={creerMutation.isPending}
          />
        </DialogContent>
      </Dialog>

      {/* Dialog — Modifier un utilisateur */}
      <Dialog open={!!dialogModifier} onOpenChange={() => setDialogModifier(null)}>
        <DialogContent className="sm:max-w-md rounded-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-slate-900">
              <Edit className="w-5 h-5 text-blue-500" />
              Modifier l'utilisateur
            </DialogTitle>
            <DialogDescription className="text-slate-500">
              Modifiez les informations de {dialogModifier?.prenom} {dialogModifier?.nom}.
            </DialogDescription>
          </DialogHeader>
          {dialogModifier && (
            <FormulaireUtilisateurComp
              modeModification
              valeurDefaut={{
                prenom: dialogModifier.prenom,
                nom: dialogModifier.nom,
                email: dialogModifier.email,
                role: dialogModifier.role,
                telephone: dialogModifier.telephone ?? '',
                motDePasse: '',
              }}
              onSoumettre={(donnees) =>
                modifierMutation.mutate({ id: dialogModifier.id, donnees })
              }
              enChargement={modifierMutation.isPending}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Dialog — Confirmation de suppression */}
      <Dialog open={!!dialogSupprimer} onOpenChange={() => setDialogSupprimer(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-700">
              <Trash2 className="w-5 h-5" />
              Supprimer l'utilisateur
            </DialogTitle>
            <DialogDescription>
              Êtes-vous sûr de vouloir supprimer{' '}
              <strong>
                {dialogSupprimer?.prenom} {dialogSupprimer?.nom}
              </strong>{' '}
              ? Cette action est irréversible.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogSupprimer(null)}>
              Annuler
            </Button>
            <Button
              variant="destructive"
              disabled={supprimerMutation.isPending}
              onClick={() => dialogSupprimer && supprimerMutation.mutate(dialogSupprimer.id)}
            >
              {supprimerMutation.isPending ? 'Suppression…' : 'Supprimer'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default UsersPage;
