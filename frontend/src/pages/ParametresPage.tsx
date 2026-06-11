// Page des paramètres système — accessible uniquement aux ADMIN
import { useState } from 'react';
import { Settings, Shield, Bell, Database, Info, Save } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';

// ----- Toggle interrupteur simple -----
interface ToggleProps {
  active: boolean;
  onChange: (val: boolean) => void;
  label: string;
  description?: string;
}

const Toggle: React.FC<ToggleProps> = ({ active, onChange, label, description }) => (
  <div className="flex items-center justify-between py-2.5">
    <div className="flex-1 min-w-0 mr-4">
      <p className="text-sm font-medium text-slate-800">{label}</p>
      {description && <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{description}</p>}
    </div>
    <button
      type="button"
      onClick={() => onChange(!active)}
      className={cn(
        'relative inline-flex h-6 w-11 flex-shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00843D]/30',
        active ? 'bg-[#00843D]' : 'bg-slate-200',
      )}
      aria-checked={active}
      role="switch"
    >
      <span
        className={cn(
          'inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow-sm',
          active ? 'translate-x-6' : 'translate-x-1',
        )}
      />
    </button>
  </div>
);

// ----- Page principale -----
const ParametresPage: React.FC = () => {
  const { isDemoMode } = useAuth();

  // État des paramètres généraux
  const [nomApplication, setNomApplication] = useState('GMAO OCP — Laverie Benguerir');

  // État des paramètres de notifications
  const [alertesEmail, setAlertesEmail] = useState(true);
  const [alertesStockCritique, setAlertesStockCritique] = useState(true);
  const [notificationsIntervention, setNotificationsIntervention] = useState(true);
  const [seuilAlerte, setSeuilAlerte] = useState('5');

  // État notifications WebSocket
  const [notificationsWs, setNotificationsWs] = useState(true);

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* ── En-tête ── */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl gradient-ocp flex items-center justify-center shadow-sm">
          <Settings className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Paramètres système</h1>
          <p className="text-sm text-slate-500 font-medium">Configuration générale de l'application GMAO</p>
        </div>
      </div>

      {/* ── Bannière mode démo ── */}
      {isDemoMode && (
        <div className="flex items-center gap-3 p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-700 text-sm font-medium">
          <Database className="w-5 h-5 flex-shrink-0" />
          <span>
            <strong>Mode démo actif</strong> — les modifications ne sont pas persistées (backend requis).
          </span>
        </div>
      )}

      {/* 1. Paramètres généraux */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-slate-500" />
            Paramètres généraux
          </CardTitle>
          <CardDescription>Informations de base de l'application</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label className="text-sm font-medium text-slate-700" htmlFor="nom-app">
              Nom de l'application
            </Label>
            <Input
              id="nom-app"
              value={nomApplication}
              onChange={(e) => setNomApplication(e.target.value)}
              placeholder="Nom de l'application"
              className="border-slate-200 focus:border-[#00843D] focus:ring-[#00843D]/15"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-sm font-medium text-slate-700" htmlFor="site">Site</Label>
            <Input
              id="site"
              value="Laverie de Benguerir — MIG/B/L"
              readOnly
              className="bg-slate-50 text-slate-500 cursor-not-allowed border-slate-200"
            />
            <p className="text-xs text-slate-400">Le site ne peut pas être modifié.</p>
          </div>

          <div className="space-y-1.5">
            <Label className="text-sm font-medium text-slate-700" htmlFor="version">
              Version de l'application
            </Label>
            <Input
              id="version"
              value="1.0.0"
              readOnly
              className="bg-slate-50 text-slate-500 cursor-not-allowed border-slate-200"
            />
          </div>

          <div className="flex justify-end">
            <Button size="sm" className="flex items-center gap-2 bg-[#00843D] hover:bg-[#006B31] text-white rounded-lg shadow-sm">
              <Save className="w-4 h-4" />
              Enregistrer
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 2. Sécurité */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Shield className="w-5 h-5 text-red-600" />
            Sécurité
          </CardTitle>
          <CardDescription>Configuration de la sécurité et des accès</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Durée de session JWT */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border border-gray-100">
            <div>
              <p className="text-sm font-medium text-gray-900">Durée de session JWT</p>
              <p className="text-xs text-gray-500">Expiration du token d'accès</p>
            </div>
            <span className="text-sm font-semibold text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
              24 heures
            </span>
          </div>

          {/* Refresh token */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border border-gray-100">
            <div>
              <p className="text-sm font-medium text-gray-900">Durée du refresh token</p>
              <p className="text-xs text-gray-500">Renouvellement automatique de session</p>
            </div>
            <span className="text-sm font-semibold text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
              7 jours
            </span>
          </div>

          <Separator />

          {/* Politique de mot de passe */}
          <div>
            <p className="text-sm font-semibold text-gray-900 mb-2">Politique de mot de passe</p>
            <ul className="space-y-1.5 text-sm text-gray-600">
              {[
                'Minimum 8 caractères',
                'Au moins une lettre majuscule',
                'Au moins un chiffre',
                'Au moins un caractère spécial (!@#$%^&*)',
                'Hashage BCrypt (12 rounds)',
              ].map((regle) => (
                <li key={regle} className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500 flex-shrink-0" />
                  {regle}
                </li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* 3. Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Bell className="w-5 h-5 text-yellow-600" />
            Notifications
          </CardTitle>
          <CardDescription>Configuration des alertes et notifications système</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <Toggle
            active={alertesEmail}
            onChange={setAlertesEmail}
            label="Alertes par email"
            description="Envoyer des emails pour les alertes critiques"
          />
          <Separator />
          <Toggle
            active={alertesStockCritique}
            onChange={setAlertesStockCritique}
            label="Alertes stock critique"
            description="Notifier lorsqu'une pièce atteint son seuil minimum"
          />
          <Separator />
          <Toggle
            active={notificationsIntervention}
            onChange={setNotificationsIntervention}
            label="Notifications interventions"
            description="Notifier lors de la création ou modification d'une intervention"
          />
          <Separator />
          <Toggle
            active={notificationsWs}
            onChange={setNotificationsWs}
            label="Notifications temps réel (WebSocket)"
            description="Notifications instantanées via WebSocket STOMP"
          />
          <Separator />

          {/* Seuil d'alerte stock */}
          <div className="pt-2 space-y-1">
            <Label htmlFor="seuil-alerte">
              Seuil d'alerte stock par défaut (quantité minimale)
            </Label>
            <div className="flex items-center gap-2 max-w-xs">
              <Input
                id="seuil-alerte"
                type="number"
                min="1"
                max="100"
                value={seuilAlerte}
                onChange={(e) => setSeuilAlerte(e.target.value)}
                className="w-28"
              />
              <span className="text-sm text-gray-500">unités</span>
            </div>
            <p className="text-xs text-gray-400">
              Valeur utilisée si aucun seuil spécifique n'est défini pour une pièce.
            </p>
          </div>

          <div className="flex justify-end pt-2">
            <Button size="sm" className="flex items-center gap-2">
              <Save className="w-4 h-4" />
              Enregistrer
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 4. Base de données */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Database className="w-5 h-5 text-indigo-600" />
            Base de données
          </CardTitle>
          <CardDescription>Statut de connexion PostgreSQL</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-3 rounded-lg border">
            <div>
              <p className="text-sm font-medium text-gray-900">Statut PostgreSQL 16</p>
              <p className="text-xs text-gray-500">Hôte : localhost:5432 — Base : gmao_ocp</p>
            </div>
            {isDemoMode ? (
              <span className="flex items-center gap-1.5 text-sm font-semibold text-orange-700 bg-orange-50 px-3 py-1 rounded-full border border-orange-200">
                <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
                Mode démo
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-sm font-semibold text-green-700 bg-green-50 px-3 py-1 rounded-full border border-green-200">
                <span className="w-2 h-2 rounded-full bg-green-500" />
                Connecté
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            {[
              { label: 'ORM', valeur: 'Hibernate 6 (JPA)' },
              { label: 'Migrations', valeur: 'Flyway' },
              { label: 'Pool de connexions', valeur: 'HikariCP' },
              { label: 'Clés primaires', valeur: 'UUID (gen_random_uuid)' },
            ].map(({ label, valeur }) => (
              <div key={label} className="flex flex-col p-3 bg-gray-50 rounded-lg border border-gray-100">
                <span className="text-xs text-gray-500">{label}</span>
                <span className="font-medium text-gray-900 mt-0.5">{valeur}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 5. À propos */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Info className="w-5 h-5 text-blue-600" />
            À propos
          </CardTitle>
          <CardDescription>Informations sur l'application et le projet</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            {[
              { label: 'Version', valeur: '1.0.0' },
              { label: 'Période de stage', valeur: '04/05/2026 – 29/05/2026' },
              { label: 'Type de projet', valeur: 'Stage BTS DAI' },
              { label: 'Groupe', valeur: 'OCP — Benguerir' },
            ].map(({ label, valeur }) => (
              <div key={label} className="flex flex-col p-3 bg-gray-50 rounded-lg border border-gray-100">
                <span className="text-xs text-gray-500">{label}</span>
                <span className="font-medium text-gray-900 mt-0.5">{valeur}</span>
              </div>
            ))}
          </div>

          <Separator />

          <div>
            <p className="text-sm font-semibold text-gray-900 mb-2">Stack technique</p>
            <div className="flex flex-wrap gap-2">
              {[
                'Java 21',
                'Spring Boot 3.2',
                'Spring Security 6 + JWT',
                'PostgreSQL 16',
                'Flyway',
                'React 18',
                'TypeScript 5',
                'Vite 5',
                'Tailwind CSS 3',
                'TanStack Query v5',
                'Zustand',
              ].map((tech) => (
                <span
                  key={tech}
                  className="text-xs px-2.5 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-full font-medium"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ParametresPage;
