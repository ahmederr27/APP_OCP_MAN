// Page du calendrier des interventions avec FullCalendar
import { useState, useCallback } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import type { EventClickArg, EventContentArg, DatesSetArg } from '@fullcalendar/core';
import frLocale from '@fullcalendar/core/locales/fr';
import { Calendar, Loader2, Info } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useInterventionsCalendrier } from '@/hooks/useInterventions';
import {
  StatutInterventionLabels,
  PrioriteInterventionLabels,
  StatutIntervention,
  PrioriteIntervention,
} from '@/types/intervention';
import { getStatutInterventionClasses, getPrioriteClasses, cn } from '@/lib/utils';

// Légende des couleurs du calendrier
const legendeStatuts = [
  { statut: StatutIntervention.EN_ATTENTE, couleur: 'bg-amber-400', label: 'En attente' },
  { statut: StatutIntervention.EN_COURS, couleur: 'bg-blue-500', label: 'En cours' },
  { statut: StatutIntervention.TERMINE, couleur: 'bg-green-500', label: 'Terminé' },
  { statut: StatutIntervention.ANNULE, couleur: 'bg-red-500', label: 'Annulé' },
];

// Rendu personnalisé des événements
const EventContent: React.FC<{ eventInfo: EventContentArg }> = ({ eventInfo }) => {
  return (
    <div className="px-1.5 py-0.5 truncate w-full">
      <span className="text-xs font-medium">{eventInfo.event.title}</span>
    </div>
  );
};

const CalendrierPage: React.FC = () => {
  // Mois et année courants
  const today = new Date();
  const [currentMois, setCurrentMois] = useState(today.getMonth() + 1);
  const [currentAnnee, setCurrentAnnee] = useState(today.getFullYear());
  const [selectedEvent, setSelectedEvent] = useState<{
    titre: string;
    statut: StatutIntervention;
    priorite: PrioriteIntervention;
    technicien?: string;
    equipement: string;
    start: string;
    end?: string;
  } | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  // Récupération des interventions du mois courant
  const { data: interventions = [], isLoading } = useInterventionsCalendrier(
    currentMois,
    currentAnnee,
  );

  // Transformation des données pour FullCalendar
  const events = interventions.map((intervention) => ({
    id: intervention.id,
    title: intervention.title,
    start: intervention.start,
    end: intervention.end,
    backgroundColor: intervention.color,
    borderColor: intervention.color,
    extendedProps: intervention.extendedProps,
  }));

  // Données de démonstration si l'API n'est pas disponible
  const demoEvents = [
    {
      id: '1',
      title: 'Maintenance pompe PC-01',
      start: `${currentAnnee}-${String(currentMois).padStart(2, '0')}-05T08:00:00`,
      end: `${currentAnnee}-${String(currentMois).padStart(2, '0')}-05T12:00:00`,
      backgroundColor: '#3B82F6',
      borderColor: '#3B82F6',
      extendedProps: {
        statut: StatutIntervention.EN_COURS,
        priorite: PrioriteIntervention.HAUTE,
        technicien: 'Ali Benali',
        equipement: 'Pompe PC-01',
      },
    },
    {
      id: '2',
      title: 'Remplacement courroie CB-03',
      start: `${currentAnnee}-${String(currentMois).padStart(2, '0')}-10T09:00:00`,
      end: `${currentAnnee}-${String(currentMois).padStart(2, '0')}-10T11:00:00`,
      backgroundColor: '#F59E0B',
      borderColor: '#F59E0B',
      extendedProps: {
        statut: StatutIntervention.EN_ATTENTE,
        priorite: PrioriteIntervention.MOYENNE,
        technicien: 'Youssef Alami',
        equipement: 'Convoyeur CB-03',
      },
    },
    {
      id: '3',
      title: 'Vérification crible CV-02',
      start: `${currentAnnee}-${String(currentMois).padStart(2, '0')}-15T14:00:00`,
      end: `${currentAnnee}-${String(currentMois).padStart(2, '0')}-15T16:00:00`,
      backgroundColor: '#10B981',
      borderColor: '#10B981',
      extendedProps: {
        statut: StatutIntervention.TERMINE,
        priorite: PrioriteIntervention.BASSE,
        technicien: 'Mohamed Tazi',
        equipement: 'Crible CV-02',
      },
    },
    {
      id: '4',
      title: 'Inspection HC-01',
      start: `${currentAnnee}-${String(currentMois).padStart(2, '0')}-20`,
      backgroundColor: '#F59E0B',
      borderColor: '#F59E0B',
      extendedProps: {
        statut: StatutIntervention.EN_ATTENTE,
        priorite: PrioriteIntervention.HAUTE,
        equipement: 'Hydrocyclone HC-01',
      },
    },
    {
      id: '5',
      title: 'Maintenance FP-01',
      start: `${currentAnnee}-${String(currentMois).padStart(2, '0')}-25T08:00:00`,
      end: `${currentAnnee}-${String(currentMois).padStart(2, '0')}-25T17:00:00`,
      backgroundColor: '#3B82F6',
      borderColor: '#3B82F6',
      extendedProps: {
        statut: StatutIntervention.EN_COURS,
        priorite: PrioriteIntervention.HAUTE,
        technicien: 'Rachid Ouali',
        equipement: 'Filtre presse FP-01',
      },
    },
  ];

  const calendarEvents = events.length > 0 ? events : demoEvents;

  // Gestion du clic sur un événement
  const handleEventClick = useCallback(
    (clickInfo: EventClickArg) => {
      const event = clickInfo.event;
      const props = event.extendedProps as {
        statut: StatutIntervention;
        priorite: PrioriteIntervention;
        technicien?: string;
        equipement: string;
      };

      setSelectedEvent({
        titre: event.title,
        statut: props.statut,
        priorite: props.priorite,
        technicien: props.technicien,
        equipement: props.equipement,
        start: event.start?.toISOString() ?? '',
        end: event.end?.toISOString(),
      });
      setIsDetailOpen(true);
    },
    [],
  );

  // Navigation entre les mois
  const handleDatesSet = useCallback((info: DatesSetArg) => {
    const date = info.start;
    // FullCalendar commence sur le premier jour visible (peut être le mois précédent)
    // On prend la date du 15 pour être sûr d'être dans le bon mois
    const middleDate = new Date(date.getTime() + 15 * 24 * 60 * 60 * 1000);
    setCurrentMois(middleDate.getMonth() + 1);
    setCurrentAnnee(middleDate.getFullYear());
  }, []);

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Calendrier des interventions</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Planification et suivi des interventions par technicien
          </p>
        </div>
        {isLoading && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Chargement...
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        {/* Légende et statistiques */}
        <div className="space-y-4">
          {/* Légende des couleurs */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Info className="h-4 w-4" />
                Légende
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {legendeStatuts.map(({ couleur, label }) => (
                <div key={label} className="flex items-center gap-2">
                  <div className={`h-3 w-3 rounded-full ${couleur}`} />
                  <span className="text-sm text-[var(--text-secondary)]">{label}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Résumé du mois */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Ce mois-ci
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-[var(--text-secondary)]">Total</span>
                <span className="font-medium">{calendarEvents.length}</span>
              </div>
              {legendeStatuts.map(({ statut, label }) => {
                const count = calendarEvents.filter(
                  (e) => (e.extendedProps as { statut: string }).statut === statut,
                ).length;
                return count > 0 ? (
                  <div key={statut} className="flex justify-between text-sm">
                    <span className="text-[var(--text-secondary)]">{label}</span>
                    <span className="font-medium">{count}</span>
                  </div>
                ) : null;
              })}
            </CardContent>
          </Card>

          {/* Prochaines interventions */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Prochaines interventions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {calendarEvents
                .filter((e) => e.start && new Date(e.start) >= new Date())
                .slice(0, 4)
                .map((event) => (
                  <div
                    key={event.id}
                    className="rounded-md p-2"
                    style={{
                      background: 'var(--glass-bg-card)',
                      backdropFilter: 'blur(14px)',
                      WebkitBackdropFilter: 'blur(14px)',
                      border: '1px solid var(--glass-border)',
                      boxShadow: '0 4px 24px rgba(0,0,0,0.07)',
                    }}
                  >
                    <p className="text-xs font-medium text-[var(--text-primary)] truncate">{event.title}</p>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      {new Date(event.start).toLocaleDateString('fr-FR', {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </p>
                  </div>
                ))}
              {calendarEvents.filter((e) => e.start && new Date(e.start) >= new Date()).length === 0 && (
                <p className="text-xs text-[var(--text-muted)] text-center py-2">Aucune intervention planifiée</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Calendrier principal */}
        <Card className="lg:col-span-3">
          <CardContent className="p-4">
            <FullCalendar
              plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
              initialView="dayGridMonth"
              locale={frLocale}
              headerToolbar={{
                left: 'prev,next today',
                center: 'title',
                right: 'dayGridMonth,timeGridWeek,timeGridDay',
              }}
              events={calendarEvents}
              eventClick={handleEventClick}
              datesSet={handleDatesSet}
              eventContent={(eventInfo) => <EventContent eventInfo={eventInfo} />}
              height="auto"
              aspectRatio={1.5}
              eventDisplay="block"
              dayMaxEvents={3}
              moreLinkText={(n) => `+${n} autres`}
              nowIndicator={true}
              weekNumbers={false}
              navLinks={true}
              editable={false}
              selectable={false}
            />
          </CardContent>
        </Card>
      </div>

      {/* Modal de détail d'un événement */}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              Détail de l'intervention
            </DialogTitle>
          </DialogHeader>
          {selectedEvent && (
            <div className="space-y-4">
              <div>
                <p className="text-xs font-medium text-[var(--text-secondary)]">Titre</p>
                <p className="font-semibold text-[var(--text-primary)] mt-0.5">{selectedEvent.titre}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-medium text-[var(--text-secondary)] mb-1">Statut</p>
                  <span
                    className={cn(
                      'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold',
                      getStatutInterventionClasses(selectedEvent.statut),
                    )}
                  >
                    {StatutInterventionLabels[selectedEvent.statut]}
                  </span>
                </div>
                <div>
                  <p className="text-xs font-medium text-[var(--text-secondary)] mb-1">Priorité</p>
                  <span
                    className={cn(
                      'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold',
                      getPrioriteClasses(selectedEvent.priorite),
                    )}
                  >
                    {PrioriteInterventionLabels[selectedEvent.priorite]}
                  </span>
                </div>
              </div>
              <div>
                <p className="text-xs font-medium text-[var(--text-secondary)]">Équipement</p>
                <p className="text-sm mt-0.5">{selectedEvent.equipement}</p>
              </div>
              {selectedEvent.technicien && (
                <div>
                  <p className="text-xs font-medium text-[var(--text-secondary)]">Technicien assigné</p>
                  <p className="text-sm mt-0.5">{selectedEvent.technicien}</p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-medium text-[var(--text-secondary)]">Début</p>
                  <p className="text-sm mt-0.5">
                    {new Date(selectedEvent.start).toLocaleString('fr-FR', {
                      dateStyle: 'short',
                      timeStyle: 'short',
                    })}
                  </p>
                </div>
                {selectedEvent.end && (
                  <div>
                    <p className="text-xs font-medium text-[var(--text-secondary)]">Fin</p>
                    <p className="text-sm mt-0.5">
                      {new Date(selectedEvent.end).toLocaleString('fr-FR', {
                        dateStyle: 'short',
                        timeStyle: 'short',
                      })}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CalendrierPage;
