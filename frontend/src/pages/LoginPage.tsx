// Page de connexion premium — branding OCP à gauche, formulaire à droite
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Loader2, CheckCircle2, Wrench, Package, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/useAuth';

// Schéma de validation du formulaire de connexion
const loginSchema = z.object({
  email: z
    .string()
    .min(1, "L'email est requis")
    .email("Format d'email invalide"),
  password: z
    .string()
    .min(1, 'Le mot de passe est requis')
    .min(6, 'Le mot de passe doit contenir au moins 6 caractères'),
});

type LoginFormData = z.infer<typeof loginSchema>;

// Fonctionnalités clés présentées sur le panneau gauche
const features = [
  {
    icon: Wrench,
    titre: 'Gestion des interventions',
    description: 'Suivi complet des maintenances préventives et correctives',
  },
  {
    icon: Package,
    titre: 'Stock de pièces de rechange',
    description: 'Inventaire en temps réel avec alertes automatiques',
  },
  {
    icon: BarChart3,
    titre: 'Tableaux de bord analytiques',
    description: 'KPIs, MTTR et indicateurs de performance en direct',
  },
];

// Comptes de démonstration
const demosComptes = [
  { role: 'Administrateur', email: 'admin@ocp.ma' },
  { role: 'Responsable', email: 'responsable@ocp.ma' },
  { role: 'Ingénieur', email: 'ingenieur@ocp.ma' },
  { role: 'Technicien', email: 'technicien@ocp.ma' },
];

const LoginPage: React.FC = () => {
  const { login, isLoading } = useAuth();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = (data: LoginFormData) => {
    login(data);
  };

  // Remplissage rapide d'un compte de démonstration
  const handleRemplirCompte = (email: string) => {
    setValue('email', email);
    setValue('password', 'Admin123!');
  };

  return (
    <div className="min-h-screen flex">
      {/* ───────────────────────────────────────────────
          Panneau gauche — branding OCP
          ─────────────────────────────────────────────── */}
      <div className="hidden lg:flex lg:w-[52%] gradient-ocp flex-col justify-between p-12 relative overflow-hidden">
        {/* Cercles décoratifs en arrière-plan */}
        <div className="absolute -top-24 -right-24 h-80 w-80 rounded-full bg-white/5" />
        <div className="absolute -bottom-16 -left-16 h-64 w-64 rounded-full bg-white/5" />
        <div className="absolute top-1/2 right-8 h-32 w-32 rounded-full bg-white/5 -translate-y-1/2" />

        {/* Logo et titre */}
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-2">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/20 backdrop-blur-sm">
              <img
                src="/ocp-logo.png"
                alt="OCP Group"
                className="h-10 w-10 object-contain"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight">GMAO OCP</h1>
              <p className="text-white/65 text-sm font-medium">Gestion de Maintenance Assistée</p>
            </div>
          </div>
        </div>

        {/* Contenu central */}
        <div className="relative z-10 flex-1 flex flex-col justify-center -mt-8">
          <div className="mb-10">
            <h2 className="text-4xl font-bold text-white leading-tight mb-3">
              Laverie de
              <br />
              Benguerir
            </h2>
            <p className="text-white/70 text-base font-medium">
              MIG/B/L — Mine de Benguerir · OCP Group
            </p>
          </div>

          {/* Fonctionnalités clés */}
          <div className="space-y-5">
            {features.map(({ icon: Icon, titre, description }) => (
              <div key={titre} className="flex items-start gap-4">
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/20">
                  <Icon className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="font-semibold text-white text-sm leading-tight">{titre}</p>
                  <p className="text-sm text-white/65 mt-0.5 leading-relaxed">{description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer panneau gauche */}
        <div className="relative z-10">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-white/60" />
            <p className="text-xs text-white/60 font-medium">
              Système sécurisé — JWT + Spring Security 6
            </p>
          </div>
        </div>
      </div>

      {/* ───────────────────────────────────────────────
          Panneau droit — formulaire de connexion
          ─────────────────────────────────────────────── */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 bg-white">
        <div className="w-full max-w-sm">
          {/* Logo mobile */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-10">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl gradient-ocp">
              <img
                src="/ocp-logo.png"
                alt="OCP"
                className="h-8 w-8 object-contain"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            </div>
            <div>
              <p className="font-bold text-slate-900 text-lg">GMAO OCP</p>
              <p className="text-xs text-slate-500">Laverie de Benguerir</p>
            </div>
          </div>

          {/* Titre du formulaire */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Connexion</h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Accédez à votre espace GMAO OCP
            </p>
          </div>

          {/* Formulaire */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            {/* Email */}
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-sm font-medium text-slate-700">
                Adresse email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="votre.email@ocp.ma"
                autoComplete="email"
                {...register('email')}
                className={`border-slate-200 focus:border-[#00843D] focus:ring-2 focus:ring-[#00843D]/15 ${
                  errors.email ? 'border-red-400 focus:border-red-400 focus:ring-red-400/15' : ''
                }`}
              />
              {errors.email && (
                <p className="text-xs text-red-500 font-medium">{errors.email.message}</p>
              )}
            </div>

            {/* Mot de passe */}
            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-sm font-medium text-slate-700">
                Mot de passe
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  {...register('password')}
                  className={`pr-10 border-slate-200 focus:border-[#00843D] focus:ring-2 focus:ring-[#00843D]/15 ${
                    errors.password ? 'border-red-400 focus:border-red-400 focus:ring-red-400/15' : ''
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-red-500 font-medium">{errors.password.message}</p>
              )}
            </div>

            {/* Bouton de connexion */}
            <Button
              type="submit"
              className="w-full gradient-ocp text-white hover:opacity-90 transition-opacity font-semibold shadow-sm h-10"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Connexion en cours...
                </>
              ) : (
                'Se connecter'
              )}
            </Button>
          </form>

          {/* Comptes de démonstration */}
          <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold text-slate-600 mb-3 flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#00843D] inline-block" />
              Comptes de démonstration
            </p>
            <div className="space-y-2">
              {demosComptes.map(({ role, email }) => (
                <button
                  key={email}
                  type="button"
                  onClick={() => handleRemplirCompte(email)}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-xs hover:bg-white hover:shadow-sm border border-transparent hover:border-slate-200 transition-all text-left group"
                >
                  <span className="font-semibold text-slate-700 group-hover:text-slate-900">
                    {role}
                  </span>
                  <span className="text-slate-400 group-hover:text-slate-600">{email}</span>
                </button>
              ))}
            </div>
            <p className="mt-2.5 pt-2.5 border-t border-slate-200 text-[11px] text-slate-400 text-center">
              Mot de passe : <span className="font-mono font-semibold text-slate-500">Admin123!</span>
            </p>
          </div>

          {/* Footer */}
          <p className="mt-8 text-center text-xs text-slate-400">
            © 2026 OCP Group — Laverie de Benguerir
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
