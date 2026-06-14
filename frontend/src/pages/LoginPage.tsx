// Page de connexion — design professionnel pour rapport de stage BTS DAI
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Eye, EyeOff, Loader2, Shield, Wrench,
  Package, BarChart3, Calendar, Users, Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/useAuth';

const loginSchema = z.object({
  email: z.string().min(1, "L'email est requis").email("Format d'email invalide"),
  password: z.string().min(1, 'Le mot de passe est requis').min(6, 'Au moins 6 caractères'),
});

type LoginFormData = z.infer<typeof loginSchema>;

const modules = [
  { icon: Wrench,    label: 'Interventions',  desc: 'Maintenance préventive & corrective' },
  { icon: Package,   label: 'Stock pièces',   desc: 'Inventaire & alertes automatiques'   },
  { icon: BarChart3, label: 'Dashboard',      desc: 'KPIs, MTTR & indicateurs temps réel' },
  { icon: Calendar,  label: 'Calendrier',     desc: 'Planning des interventions'           },
  { icon: Users,     label: 'Utilisateurs',   desc: 'Gestion des rôles & accès'           },
  { icon: Zap,       label: 'Notifications',  desc: 'Alertes WebSocket en temps réel'     },
];

const stats = [
  { value: '4',    label: 'Rôles métier'     },
  { value: '22+',  label: 'Équipements'      },
  { value: '29+',  label: 'Pièces en stock'  },
  { value: '100%', label: 'Sécurisé JWT'     },
];

const comptes = [
  { role: 'Administrateur', email: 'admin@ocp.ma',        couleur: 'bg-red-500'    },
  { role: 'Responsable',    email: 'responsable@ocp.ma',  couleur: 'bg-amber-500'  },
  { role: 'Ingénieur',      email: 'ingenieur@ocp.ma',    couleur: 'bg-blue-500'   },
  { role: 'Technicien',     email: 'technicien@ocp.ma',   couleur: 'bg-slate-500'  },
];

const LoginPage: React.FC = () => {
  const { login, isLoading } = useAuth();
  const [showPassword, setShowPassword] = useState(false);

  const { register, handleSubmit, setValue, formState: { errors } } =
    useForm<LoginFormData>({ resolver: zodResolver(loginSchema) });

  return (
    <div className="min-h-screen flex bg-slate-50">

      {/* ── Panneau gauche ── */}
      <div className="hidden lg:flex lg:w-[54%] relative flex-col overflow-hidden"
           style={{ background: 'linear-gradient(145deg, #004d25 0%, #00843D 45%, #00a84f 100%)' }}>

        {/* Grille décorative */}
        <div className="absolute inset-0 opacity-[0.07]"
             style={{ backgroundImage: 'linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

        {/* Cercles décoratifs */}
        <div className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-white/5 blur-sm" />
        <div className="absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-black/10" />
        <div className="absolute top-1/3 right-0 h-48 w-48 rounded-full bg-white/5" />

        <div className="relative z-10 flex flex-col h-full p-12">

          {/* En-tête logo */}
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 ring-2 ring-white/25 backdrop-blur-sm shadow-lg">
              <img src="/ocp-logo.png" alt="OCP" className="h-9 w-9 object-contain"
                   onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">OCP Group</h1>
              <p className="text-white/60 text-xs font-medium">Groupe Chimique Marocain</p>
            </div>
          </div>

          {/* Titre principal */}
          <div className="mt-14 mb-10">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 mb-5 ring-1 ring-white/20">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 animate-pulse" />
              <span className="text-xs font-semibold text-white/90 tracking-wide uppercase">
                Système actif — Benguerir
              </span>
            </div>
            <h2 className="text-5xl font-extrabold text-white leading-none tracking-tight mb-4">
              GMAO<br />
              <span className="text-white/75">OCP</span>
            </h2>
            <p className="text-white/65 text-sm font-medium leading-relaxed max-w-xs">
              Gestion de Maintenance Assistée par Ordinateur<br />
              Laverie de Benguerir — MIG/B/L
            </p>
          </div>

          {/* Statistiques */}
          <div className="grid grid-cols-4 gap-3 mb-10">
            {stats.map(({ value, label }) => (
              <div key={label} className="rounded-xl bg-white/10 ring-1 ring-white/15 p-3 text-center backdrop-blur-sm">
                <p className="text-2xl font-bold text-white leading-none mb-1">{value}</p>
                <p className="text-[10px] text-white/60 font-medium leading-tight">{label}</p>
              </div>
            ))}
          </div>

          {/* Modules */}
          <div className="grid grid-cols-2 gap-2.5 mb-auto">
            {modules.map(({ icon: Icon, label, desc }) => (
              <div key={label} className="flex items-center gap-3 rounded-xl bg-white/8 ring-1 ring-white/10 p-3 backdrop-blur-sm hover:bg-white/12 transition-colors">
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-white/15">
                  <Icon className="h-4 w-4 text-white" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white truncate">{label}</p>
                  <p className="text-[10px] text-white/55 leading-tight truncate">{desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Footer stage */}
          <div className="mt-8 pt-6 border-t border-white/15">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[11px] font-bold text-white/80 uppercase tracking-widest mb-1">
                  Stage de fin d'études
                </p>
                <p className="text-xs text-white/55">BTS Développement des Applications Informatiques</p>
                <p className="text-xs text-white/55 mt-0.5">04 mai 2026 — 29 mai 2026</p>
              </div>
              <div className="flex items-center gap-1.5 text-white/50">
                <Shield className="h-3.5 w-3.5" />
                <span className="text-[10px] font-medium">JWT · Spring Security 6</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Panneau droit — formulaire ── */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 bg-white">
        <div className="w-full max-w-[360px]">

          {/* Logo mobile uniquement */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-10">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl"
                 style={{ background: 'linear-gradient(135deg,#00843D,#005C2A)' }}>
              <img src="/ocp-logo.png" alt="OCP" className="h-8 w-8 object-contain"
                   onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
            </div>
            <div>
              <p className="font-bold text-slate-900 text-lg">GMAO OCP</p>
              <p className="text-xs text-slate-500">Laverie de Benguerir</p>
            </div>
          </div>

          {/* Titre */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Connexion</h2>
            <p className="mt-1.5 text-sm text-slate-500 leading-relaxed">
              Accédez à votre espace de gestion
            </p>
          </div>

          {/* Formulaire */}
          <form onSubmit={handleSubmit((d) => login(d))} className="space-y-5" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-sm font-semibold text-slate-700">
                Adresse email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="votre.email@ocp.ma"
                autoComplete="email"
                {...register('email')}
                className={`h-11 border-slate-200 focus:border-[#00843D] focus:ring-2 focus:ring-[#00843D]/15 text-sm ${
                  errors.email ? 'border-red-400 focus:border-red-400 focus:ring-red-400/15' : ''
                }`}
              />
              {errors.email && (
                <p className="text-xs text-red-500 font-medium">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-sm font-semibold text-slate-700">
                Mot de passe
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  {...register('password')}
                  className={`h-11 pr-10 border-slate-200 focus:border-[#00843D] focus:ring-2 focus:ring-[#00843D]/15 text-sm ${
                    errors.password ? 'border-red-400 focus:border-red-400 focus:ring-red-400/15' : ''
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-red-500 font-medium">{errors.password.message}</p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full h-11 text-white font-semibold shadow-md hover:opacity-90 transition-opacity text-sm"
              style={{ background: 'linear-gradient(135deg,#00843D,#005C2A)' }}
              disabled={isLoading}
            >
              {isLoading ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Connexion en cours...</>
              ) : (
                'Se connecter'
              )}
            </Button>
          </form>

          {/* Comptes de démonstration */}
          <div className="mt-7 rounded-2xl border border-slate-200 bg-slate-50/80 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
              <p className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Comptes de démonstration
              </p>
              <span className="text-[10px] font-mono font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                Admin123!
              </span>
            </div>
            <div className="p-2 space-y-1">
              {comptes.map(({ role, email, couleur }) => (
                <button
                  key={email}
                  type="button"
                  onClick={() => { setValue('email', email); setValue('password', 'Admin123!'); }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs hover:bg-white hover:shadow-sm border border-transparent hover:border-slate-200 transition-all text-left group"
                >
                  <span className={`h-2 w-2 rounded-full flex-shrink-0 ${couleur}`} />
                  <span className="font-semibold text-slate-700 group-hover:text-slate-900 w-28 flex-shrink-0">
                    {role}
                  </span>
                  <span className="text-slate-400 group-hover:text-slate-500 truncate">{email}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="mt-8 text-center">
            <p className="text-[11px] text-slate-400">
              © 2026 <span className="font-semibold text-slate-500">OCP Group</span> — Laverie de Benguerir
            </p>
            <p className="text-[10px] text-slate-300 mt-0.5">
              Projet BTS DAI · Stage 04/05/2026 – 29/05/2026
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
