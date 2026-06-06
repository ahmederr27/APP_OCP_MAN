// Page de connexion avec branding OCP
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Factory, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/useAuth';

// Schéma de validation du formulaire de connexion
const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'L\'email est requis')
    .email('Format d\'email invalide'),
  password: z
    .string()
    .min(1, 'Le mot de passe est requis')
    .min(6, 'Le mot de passe doit contenir au moins 6 caractères'),
});

type LoginFormData = z.infer<typeof loginSchema>;

const LoginPage: React.FC = () => {
  const { login, isLoading } = useAuth();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = (data: LoginFormData) => {
    login(data);
  };

  return (
    <div className="min-h-screen flex">
      {/* Panneau gauche : branding OCP */}
      <div className="hidden lg:flex lg:w-1/2 gradient-ocp flex-col items-center justify-center p-12 text-white">
        <div className="max-w-md text-center">
          {/* Logo OCP */}
          <div className="mb-8 flex justify-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm">
              <Factory className="h-12 w-12 text-white" />
            </div>
          </div>

          <h1 className="text-4xl font-bold mb-4">GMAO OCP</h1>
          <p className="text-xl font-medium mb-2 text-white/90">Laverie de Benguerir</p>
          <p className="text-white/70 mb-8">MIG/B/L — Mine de Benguerir</p>

          <div className="border-t border-white/20 pt-8 space-y-4 text-left">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 h-6 w-6 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                <span className="text-xs font-bold">1</span>
              </div>
              <div>
                <p className="font-medium">Gestion des interventions</p>
                <p className="text-sm text-white/70">Suivi complet des maintenances préventives et correctives</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="mt-0.5 h-6 w-6 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                <span className="text-xs font-bold">2</span>
              </div>
              <div>
                <p className="font-medium">Stock de pièces de rechange</p>
                <p className="text-sm text-white/70">Inventaire en temps réel avec alertes automatiques</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="mt-0.5 h-6 w-6 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                <span className="text-xs font-bold">3</span>
              </div>
              <div>
                <p className="font-medium">Tableaux de bord analytiques</p>
                <p className="text-sm text-white/70">KPIs, MTTR et indicateurs de performance en direct</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Panneau droit : formulaire de connexion */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 bg-white">
        <div className="w-full max-w-sm">
          {/* Logo mobile */}
          <div className="lg:hidden flex justify-center mb-8">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl gradient-ocp">
              <Factory className="h-8 w-8 text-white" />
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900">Connexion</h2>
            <p className="mt-1 text-sm text-gray-500">
              Accédez à votre espace GMAO OCP
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            {/* Champ Email */}
            <div className="space-y-1.5">
              <Label htmlFor="email">Adresse email</Label>
              <Input
                id="email"
                type="email"
                placeholder="votre.email@ocp.ma"
                autoComplete="email"
                {...register('email')}
                className={errors.email ? 'border-red-500 focus-visible:ring-red-500' : ''}
              />
              {errors.email && (
                <p className="text-xs text-red-600">{errors.email.message}</p>
              )}
            </div>

            {/* Champ Mot de passe */}
            <div className="space-y-1.5">
              <Label htmlFor="password">Mot de passe</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  {...register('password')}
                  className={errors.password ? 'border-red-500 focus-visible:ring-red-500 pr-10' : 'pr-10'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-red-600">{errors.password.message}</p>
              )}
            </div>

            {/* Bouton de connexion */}
            <Button
              type="submit"
              className="w-full gradient-ocp text-white"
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
          <div className="mt-8 rounded-lg border border-gray-200 bg-gray-50 p-4">
            <p className="text-xs font-medium text-gray-600 mb-3">Comptes de démonstration :</p>
            <div className="space-y-1.5 text-xs text-gray-500">
              <div className="flex justify-between">
                <span className="font-medium text-gray-700">Administrateur</span>
                <span>admin@ocp.ma</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-gray-700">Responsable</span>
                <span>responsable@ocp.ma</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-gray-700">Ingénieur</span>
                <span>ingenieur@ocp.ma</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-gray-700">Technicien</span>
                <span>technicien@ocp.ma</span>
              </div>
              <p className="pt-1 text-gray-400">Mot de passe : Admin123!</p>
            </div>
          </div>

          {/* Footer */}
          <p className="mt-8 text-center text-xs text-gray-400">
            © 2026 OCP Group — Laverie de Benguerir
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
