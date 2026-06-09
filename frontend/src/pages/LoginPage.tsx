// Page de connexion avec branding OCP — design refonte
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Loader2, Shield, Mail, Lock, Wrench, Package, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';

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

// Fonctionnalités présentées sur le panneau gauche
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

const LoginPage: React.FC = () => {
  const { login, isLoading } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [erreurGlobale, setErreurGlobale] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = (data: LoginFormData) => {
    setErreurGlobale(null);
    login(data);
  };

  return (
    <div className="min-h-screen flex">
      {/* ════════════════════════════════════════════
          PANNEAU GAUCHE 60% — Branding OCP
          ════════════════════════════════════════════ */}
      <div
        className="hidden md:flex md:w-3/5 relative flex-col items-center justify-center overflow-hidden"
        style={{
          backgroundImage: 'var(--app-bg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        {/* Overlay sombre pour lisibilité du texte */}
        <div className="absolute inset-0 bg-black/40 dark:bg-black/60" />
        {/* Cercles décoratifs */}
        <div className="absolute top-[-80px] right-[-80px] h-72 w-72 rounded-full bg-white/5" />
        <div className="absolute bottom-[-60px] left-[-60px] h-56 w-56 rounded-full bg-white/5" />

        {/* Contenu centré */}
        <div className="relative z-10 max-w-md px-12 text-center">
          {/* Logo OCP */}
          <div className="mb-8 flex justify-center">
            <div className="flex h-32 w-32 items-center justify-center rounded-3xl bg-white/15 shadow-ocp backdrop-blur-sm">
              <img
                src="/ocp-logo.png"
                alt="OCP Group"
                className="h-24 w-24 object-contain drop-shadow-lg"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  const parent = target.parentElement;
                  if (parent) {
                    parent.innerHTML = '<span class="text-white font-black text-3xl tracking-tight">OCP</span>';
                  }
                }}
              />
            </div>
          </div>

          {/* Titre et sous-titre */}
          <h1 className="text-4xl font-black text-white mb-2 tracking-tight">
            Bienvenue sur GMAO OCP
          </h1>
          <p className="text-lg font-medium text-white/80 mb-1">
            Laverie de Benguerir
          </p>
          <p className="text-sm text-white/55 mb-10">
            MIG/B/L — Mine de Benguerir
          </p>

          {/* Séparateur */}
          <div className="h-px bg-white/20 mb-8" />

          {/* Fonctionnalités */}
          <div className="space-y-5 text-left">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="font-semibold text-white text-sm leading-tight">
                      {feature.titre}
                    </p>
                    <p className="text-xs text-white/60 mt-0.5 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer panneau gauche */}
        <p className="absolute bottom-6 text-xs text-white/40">
          © 2026 Groupe OCP — MIG/B/L — v1.0.0
        </p>
      </div>

      {/* ════════════════════════════════════════════
          PANNEAU DROIT 40% — Formulaire de connexion
          ════════════════════════════════════════════ */}
      <div
        className="flex flex-1 flex-col items-center justify-center px-6 py-12 relative"
        style={{
          background: 'var(--glass-bg)',
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
          borderLeft: '1px solid var(--glass-border)',
        }}
      >
        <div className="w-full max-w-sm">
          {/* Logo mobile uniquement */}
          <div className="md:hidden flex justify-center mb-8">
            <img
              src="/ocp-logo.png"
              alt="OCP Group"
              className="h-16 w-16 object-contain"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          </div>

          {/* En-tête formulaire */}
          <div className="mb-8">
            {/* Icône bouclier */}
            <div
              className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl"
              style={{ backgroundColor: 'var(--ocp-green-light)' }}
            >
              <Shield className="h-6 w-6" style={{ color: 'var(--ocp-green)' }} />
            </div>
            <h2
              className="text-2xl font-bold leading-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              Connexion
            </h2>
            <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
              Accédez à votre espace GMAO OCP
            </p>
          </div>

          {/* Erreur globale animée */}
          {erreurGlobale && (
            <div className="mb-5 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 animate-fade-in">
              <span className="font-medium">{erreurGlobale}</span>
            </div>
          )}

          {/* Formulaire */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            {/* Champ Email */}
            <div className="space-y-1.5">
              <Label
                htmlFor="email"
                className="text-sm font-medium"
                style={{ color: 'var(--text-secondary)' }}
              >
                Adresse email
              </Label>
              <div className="relative">
                <Mail
                  className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4"
                  style={{ color: 'var(--text-muted)' }}
                />
                <Input
                  id="email"
                  type="email"
                  placeholder="votre.email@ocp.ma"
                  autoComplete="email"
                  {...register('email')}
                  className={cn(
                    'pl-9',
                    errors.email ? 'border-red-500 focus-visible:ring-red-500' : '',
                  )}
                />
              </div>
              {errors.email && (
                <p className="text-xs text-red-600 animate-fade-in">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Champ Mot de passe */}
            <div className="space-y-1.5">
              <Label
                htmlFor="password"
                className="text-sm font-medium"
                style={{ color: 'var(--text-secondary)' }}
              >
                Mot de passe
              </Label>
              <div className="relative">
                <Lock
                  className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4"
                  style={{ color: 'var(--text-muted)' }}
                />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  {...register('password')}
                  className={cn(
                    'pl-9 pr-10',
                    errors.password ? 'border-red-500 focus-visible:ring-red-500' : '',
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
                  style={{ color: 'var(--text-muted)' }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-secondary)';
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-muted)';
                  }}
                  aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-red-600 animate-fade-in">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Bouton de connexion */}
            <Button
              type="submit"
              className="w-full font-semibold text-white transition-all duration-200 hover:opacity-90 active:scale-[0.98]"
              style={{ backgroundColor: 'var(--ocp-green)' }}
              disabled={isLoading}
              size="lg"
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
          <div
            className="mt-8 rounded-xl p-4"
            style={{
              background: 'var(--glass-bg-card)',
              backdropFilter: 'blur(14px)',
              WebkitBackdropFilter: 'blur(14px)',
              border: '1px solid var(--glass-border)',
              boxShadow: '0 4px 24px rgba(0,0,0,0.07)',
            }}
          >
            <p
              className="text-xs font-semibold mb-3"
              style={{ color: 'var(--text-secondary)' }}
            >
              Comptes de démonstration
            </p>
            <div className="space-y-2">
              {[
                { role: 'Administrateur', email: 'admin@ocp.ma', color: 'bg-red-500' },
                { role: 'Responsable', email: 'responsable@ocp.ma', color: 'bg-blue-500' },
                { role: 'Ingénieur', email: 'ingenieur@ocp.ma', color: 'bg-amber-500' },
                { role: 'Technicien', email: 'technicien@ocp.ma', color: 'bg-purple-500' },
              ].map((compte) => (
                <div key={compte.email} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={cn('h-2 w-2 rounded-full flex-shrink-0', compte.color)} />
                    <span
                      className="text-xs font-medium"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {compte.role}
                    </span>
                  </div>
                  <span
                    className="text-[11px] font-mono"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {compte.email}
                  </span>
                </div>
              ))}
            </div>
            <p
              className="mt-3 pt-3 border-t text-[11px]"
              style={{
                borderColor: 'var(--border)',
                color: 'var(--text-muted)',
              }}
            >
              Mot de passe universel :{' '}
              <code
                className="rounded px-1.5 py-0.5 font-mono text-[11px]"
                style={{
                  backgroundColor: 'var(--glass-bg-card)',
                  color: 'var(--ocp-green)',
                }}
              >
                Admin123!
              </code>
            </p>
          </div>

          {/* Footer */}
          <p
            className="mt-8 text-center text-[11px]"
            style={{ color: 'var(--text-muted)' }}
          >
            © 2026 Groupe OCP — MIG/B/L — v1.0.0
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
