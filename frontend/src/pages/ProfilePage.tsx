// Page profil de l'utilisateur connecté
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { User, Phone, Mail, Calendar, Shield, Lock, Save, Eye, EyeOff } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useAuthStore } from '@/store/authStore';
import { useAuth } from '@/hooks/useAuth';
import axiosInstance from '@/api/axios';
import { Role, RoleLabels } from '@/types/auth';
import { getInitiales, formatDate, cn } from '@/lib/utils';

// ----- Couleurs des rôles -----
const roleBadgeClasses: Record<Role, string> = {
  [Role.ADMIN]:       'bg-red-100 text-red-800 border-red-300',
  [Role.RESPONSABLE]: 'bg-violet-100 text-violet-800 border-violet-300',
  [Role.INGENIEUR]:   'bg-blue-100 text-blue-800 border-blue-300',
  [Role.TECHNICIEN]:  'bg-green-100 text-green-800 border-green-300',
};

// Couleur de fond d'avatar selon le rôle
const roleAvatarClasses: Record<Role, string> = {
  [Role.ADMIN]:       'bg-red-600',
  [Role.RESPONSABLE]: 'bg-violet-600',
  [Role.INGENIEUR]:   'bg-blue-600',
  [Role.TECHNICIEN]:  'bg-green-600',
};

// ----- Schéma de validation du formulaire de profil -----
const schemaProfilSchema = z.object({
  prenom: z
    .string()
    .min(2, 'Le prénom doit contenir au moins 2 caractères')
    .max(50, 'Le prénom ne peut pas dépasser 50 caractères'),
  nom: z
    .string()
    .min(2, 'Le nom doit contenir au moins 2 caractères')
    .max(50, 'Le nom ne peut pas dépasser 50 caractères'),
  telephone: z
    .string()
    .regex(/^(\+212|0)[5-7]\d{8}$/, 'Numéro de téléphone marocain invalide (ex: +212524000001)')
    .optional()
    .or(z.literal('')),
});

type FormulaireProfil = z.infer<typeof schemaProfilSchema>;

// ----- Schéma de validation du changement de mot de passe -----
const schemaMotDePasse = z
  .object({
    ancienMotDePasse: z.string().min(1, 'L\'ancien mot de passe est requis'),
    nouveauMotDePasse: z
      .string()
      .min(8, 'Le nouveau mot de passe doit contenir au moins 8 caractères')
      .regex(/[A-Z]/, 'Doit contenir au moins une majuscule')
      .regex(/[0-9]/, 'Doit contenir au moins un chiffre')
      .regex(/[!@#$%^&*]/, 'Doit contenir au moins un caractère spécial'),
    confirmationMotDePasse: z.string().min(1, 'La confirmation est requise'),
  })
  .refine((data) => data.nouveauMotDePasse === data.confirmationMotDePasse, {
    message: 'Les mots de passe ne correspondent pas',
    path: ['confirmationMotDePasse'],
  });

type FormulaireMotDePasse = z.infer<typeof schemaMotDePasse>;

// ----- Champ de mot de passe avec toggle visibilité -----
interface ChampMotDePasseProps {
  id: string;
  label: string;
  placeholder: string;
  registration: ReturnType<ReturnType<typeof useForm<FormulaireMotDePasse>>['register']>;
  erreur?: string;
}

const ChampMotDePasse: React.FC<ChampMotDePasseProps> = ({
  id,
  label,
  placeholder,
  registration,
  erreur,
}) => {
  const [visible, setVisible] = useState(false);

  return (
    <div className="space-y-1">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          type={visible ? 'text' : 'password'}
          placeholder={placeholder}
          className={cn('pr-10', erreur && 'border-red-500')}
          {...registration}
        />
        <button
          type="button"
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
          onClick={() => setVisible((v) => !v)}
        >
          {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
      {erreur && <p className="text-xs text-red-500">{erreur}</p>}
    </div>
  );
};

// ----- Page principale -----
const ProfilePage: React.FC = () => {
  const { user, setUser } = useAuthStore();
  const { isDemoMode } = useAuth();
  const [enregistrementProfil, setEnregistrementProfil] = useState(false);
  const [enregistrementMdp, setEnregistrementMdp] = useState(false);

  // Formulaire de modification du profil
  const {
    register: registerProfil,
    handleSubmit: handleSubmitProfil,
    formState: { errors: errorsProfil },
  } = useForm<FormulaireProfil>({
    resolver: zodResolver(schemaProfilSchema),
    defaultValues: {
      prenom: user?.prenom ?? '',
      nom: user?.nom ?? '',
      telephone: user?.telephone ?? '',
    },
  });

  // Formulaire de changement de mot de passe
  const {
    register: registerMdp,
    handleSubmit: handleSubmitMdp,
    reset: resetMdp,
    formState: { errors: errorsMdp },
  } = useForm<FormulaireMotDePasse>({
    resolver: zodResolver(schemaMotDePasse),
  });

  // Soumission du formulaire de profil
  const onSoumettreProfi = async (donnees: FormulaireProfil) => {
    if (isDemoMode) {
      toast('Mode démo — modifications non sauvegardées', { icon: 'ℹ️' });
      return;
    }

    setEnregistrementProfil(true);
    try {
      const reponse = await axiosInstance.put<{ data: typeof user }>('/users/me', donnees);
      if (reponse.data.data && user) {
        setUser({ ...user, ...reponse.data.data });
      }
      toast.success('Profil mis à jour avec succès');
    } catch {
      toast.error('Erreur lors de la mise à jour du profil');
    } finally {
      setEnregistrementProfil(false);
    }
  };

  // Soumission du changement de mot de passe
  const onSoumettreMdp = async (donnees: FormulaireMotDePasse) => {
    if (isDemoMode) {
      toast('Mode démo — modifications non sauvegardées', { icon: 'ℹ️' });
      return;
    }

    setEnregistrementMdp(true);
    try {
      await axiosInstance.put('/users/me/password', {
        ancienMotDePasse: donnees.ancienMotDePasse,
        nouveauMotDePasse: donnees.nouveauMotDePasse,
      });
      toast.success('Mot de passe modifié avec succès');
      resetMdp();
    } catch {
      toast.error('Mot de passe actuel incorrect ou erreur serveur');
    } finally {
      setEnregistrementMdp(false);
    }
  };

  if (!user) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600" />
    </div>
  );

  const role = user.role as Role;

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Bannière mode démo */}
      {isDemoMode && (
        <div className="flex items-center gap-3 p-3 bg-orange-50 border border-orange-200 rounded-xl text-orange-700 text-sm">
          <Shield className="w-5 h-5 flex-shrink-0" />
          <span>
            <strong>Mode démo actif</strong> — les modifications ne seront pas sauvegardées.
          </span>
        </div>
      )}

      {/* En-tête avec avatar */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
            {/* Avatar avec initiales */}
            <div
              className={cn(
                'w-20 h-20 rounded-2xl flex items-center justify-center text-white text-2xl font-bold flex-shrink-0 shadow-md',
                roleAvatarClasses[role],
              )}
            >
              {getInitiales(user.prenom, user.nom)}
            </div>

            {/* Informations principales */}
            <div className="flex-1 text-center sm:text-left">
              <h2 className="text-2xl font-bold text-[var(--text-primary)]">
                {user.prenom} {user.nom}
              </h2>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-2">
                <Badge className={cn('border', roleBadgeClasses[role])}>
                  {RoleLabels[role]}
                </Badge>
                <Badge variant={user.actif ? 'default' : 'destructive'} className="text-xs">
                  {user.actif ? 'Actif' : 'Inactif'}
                </Badge>
              </div>

              {/* Détails complémentaires */}
              <div className="flex flex-wrap justify-center sm:justify-start gap-4 mt-3 text-sm text-[var(--text-secondary)]">
                <span className="flex items-center gap-1.5">
                  <Mail className="w-4 h-4" />
                  {user.email}
                </span>
                {user.telephone && (
                  <span className="flex items-center gap-1.5">
                    <Phone className="w-4 h-4" />
                    {user.telephone}
                  </span>
                )}
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4" />
                  Membre depuis {formatDate(user.createdAt)}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Formulaire de modification du profil */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <User className="w-5 h-5 text-blue-600" />
            Modifier mes informations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmitProfil(onSoumettreProfi)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Prénom */}
              <div className="space-y-1">
                <Label htmlFor="prenom">Prénom</Label>
                <Input
                  id="prenom"
                  placeholder="Prénom"
                  className={cn(errorsProfil.prenom && 'border-red-500')}
                  {...registerProfil('prenom')}
                />
                {errorsProfil.prenom && (
                  <p className="text-xs text-red-500">{errorsProfil.prenom.message}</p>
                )}
              </div>

              {/* Nom */}
              <div className="space-y-1">
                <Label htmlFor="nom">Nom</Label>
                <Input
                  id="nom"
                  placeholder="Nom de famille"
                  className={cn(errorsProfil.nom && 'border-red-500')}
                  {...registerProfil('nom')}
                />
                {errorsProfil.nom && (
                  <p className="text-xs text-red-500">{errorsProfil.nom.message}</p>
                )}
              </div>
            </div>

            {/* Téléphone */}
            <div className="space-y-1">
              <Label htmlFor="telephone">Téléphone</Label>
              <Input
                id="telephone"
                placeholder="+212524000001"
                className={cn(errorsProfil.telephone && 'border-red-500')}
                {...registerProfil('telephone')}
              />
              {errorsProfil.telephone && (
                <p className="text-xs text-red-500">{errorsProfil.telephone.message}</p>
              )}
            </div>

            {/* Champ email en lecture seule */}
            <div className="space-y-1">
              <Label htmlFor="email-ro">Email</Label>
              <Input id="email-ro" value={user.email} readOnly className="bg-[var(--background)] text-[var(--text-secondary)] cursor-not-allowed" />
              <p className="text-xs text-[var(--text-muted)]">L'adresse email ne peut pas être modifiée.</p>
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={enregistrementProfil} className="flex items-center gap-2">
                <Save className="w-4 h-4" />
                {enregistrementProfil ? 'Enregistrement…' : 'Enregistrer les modifications'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Séparateur */}
      <Separator />

      {/* Section changement de mot de passe */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Lock className="w-5 h-5 text-orange-600" />
            Changer le mot de passe
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmitMdp(onSoumettreMdp)} className="space-y-4">
            <ChampMotDePasse
              id="ancien-mdp"
              label="Mot de passe actuel"
              placeholder="Entrez votre mot de passe actuel"
              registration={registerMdp('ancienMotDePasse')}
              erreur={errorsMdp.ancienMotDePasse?.message}
            />

            <ChampMotDePasse
              id="nouveau-mdp"
              label="Nouveau mot de passe"
              placeholder="Minimum 8 caractères, 1 majuscule, 1 chiffre, 1 spécial"
              registration={registerMdp('nouveauMotDePasse')}
              erreur={errorsMdp.nouveauMotDePasse?.message}
            />

            <ChampMotDePasse
              id="confirm-mdp"
              label="Confirmer le nouveau mot de passe"
              placeholder="Répétez le nouveau mot de passe"
              registration={registerMdp('confirmationMotDePasse')}
              erreur={errorsMdp.confirmationMotDePasse?.message}
            />

            <div className="flex justify-end">
              <Button
                type="submit"
                disabled={enregistrementMdp}
                variant="outline"
                className="flex items-center gap-2 border-orange-300 text-orange-700 hover:bg-orange-50"
              >
                <Lock className="w-4 h-4" />
                {enregistrementMdp ? 'Modification…' : 'Modifier le mot de passe'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default ProfilePage;
