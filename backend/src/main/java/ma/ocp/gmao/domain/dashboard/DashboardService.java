package ma.ocp.gmao.domain.dashboard;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import ma.ocp.gmao.domain.dashboard.dto.KpiDto;
import ma.ocp.gmao.domain.equipement.EquipementRepository;
import ma.ocp.gmao.domain.equipement.StatutEquipement;
import ma.ocp.gmao.domain.intervention.Intervention;
import ma.ocp.gmao.domain.intervention.InterventionRepository;
import ma.ocp.gmao.domain.intervention.StatutIntervention;
import ma.ocp.gmao.domain.stock.PieceRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Service du tableau de bord GMAO.
 * Calcule les KPIs, statistiques et données pour les graphiques.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class DashboardService {

    private final InterventionRepository interventionRepository;
    private final EquipementRepository equipementRepository;
    private final PieceRepository pieceRepository;

    /**
     * Calcule et retourne tous les KPIs du dashboard.
     */
    @Transactional(readOnly = true)
    public KpiDto getKpis() {
        log.debug("Calcul des KPIs du dashboard");

        // -----------------------------------------------
        // KPIs Interventions
        // -----------------------------------------------
        long totalInterventions = interventionRepository.count();
        long enAttente = interventionRepository.countByStatut(StatutIntervention.EN_ATTENTE);
        long enCours = interventionRepository.countByStatut(StatutIntervention.EN_COURS);
        long terminees = interventionRepository.countByStatut(StatutIntervention.TERMINE);
        long annulees = interventionRepository.countByStatut(StatutIntervention.ANNULE);

        // MTTR - Calcul sur les 90 derniers jours
        double mttr = calculerMttr(LocalDateTime.now().minusDays(90));

        // Taux de résolution
        double tauxResolution = totalInterventions > 0 ?
                (double) terminees / totalInterventions * 100 : 0.0;

        // -----------------------------------------------
        // KPIs Équipements
        // -----------------------------------------------
        long totalEquipements = equipementRepository.count();
        long equipementsActifs = equipementRepository.countByStatut(StatutEquipement.ACTIF);
        long equipementsEnPanne = equipementRepository.countByStatut(StatutEquipement.EN_PANNE);
        long equipementsMaintenance = equipementRepository.countByStatut(StatutEquipement.MAINTENANCE);

        double tauxDisponibilite = totalEquipements > 0 ?
                (double) equipementsActifs / totalEquipements * 100 : 0.0;

        // -----------------------------------------------
        // KPIs Stock
        // -----------------------------------------------
        long totalPieces = pieceRepository.count();
        long piecesStockCritique = pieceRepository.countStockCritique();
        double valeurStockTotal = pieceRepository.calculerValeurTotaleStock();

        // -----------------------------------------------
        // Données graphiques
        // -----------------------------------------------
        Map<String, Long> interventionsParStatut = new LinkedHashMap<>();
        interventionsParStatut.put("EN_ATTENTE", enAttente);
        interventionsParStatut.put("EN_COURS", enCours);
        interventionsParStatut.put("TERMINE", terminees);
        interventionsParStatut.put("ANNULE", annulees);

        return KpiDto.builder()
                .totalInterventions(totalInterventions)
                .interventionsEnAttente(enAttente)
                .interventionsEnCours(enCours)
                .interventionsTerminees(terminees)
                .interventionsAnnulees(annulees)
                .mttr(Math.round(mttr * 10.0) / 10.0)
                .tauxResolution(Math.round(tauxResolution * 10.0) / 10.0)
                .totalEquipements(totalEquipements)
                .equipementsActifs(equipementsActifs)
                .equipementsEnPanne(equipementsEnPanne)
                .equipementsMaintenance(equipementsMaintenance)
                .disponibilite(Math.round(tauxDisponibilite * 10.0) / 10.0)
                .valeurStockTotal(Math.round(valeurStockTotal * 100.0) / 100.0)
                .mttf(0.0)
                .totalPieces(totalPieces)
                .piecesStockCritique(piecesStockCritique)
                .interventionsParStatut(interventionsParStatut)
                .interventionsParPriorite(calculerRepartitionPriorite())
                .evolutionMensuelle(calculerEvolutionMensuelle())
                .topEquipements(calculerTopEquipements())
                .build();
    }

    /**
     * Calcule le MTTR (Mean Time To Repair) moyen en heures.
     * Basé sur les interventions terminées depuis une date donnée.
     */
    @Transactional(readOnly = true)
    public double calculerMttr(LocalDateTime depuis) {
        List<Intervention> terminees = interventionRepository
                .findInterventionsTermineesDepuis(depuis);

        if (terminees.isEmpty()) {
            return 0.0;
        }

        double totalHeures = terminees.stream()
                .mapToDouble(i -> {
                    if (i.getDateDebut() != null && i.getDateFin() != null) {
                        return ChronoUnit.MINUTES.between(i.getDateDebut(), i.getDateFin()) / 60.0;
                    }
                    return 0.0;
                })
                .average()
                .orElse(0.0);

        return totalHeures;
    }

    /**
     * Calcule la répartition des interventions par priorité.
     */
    private Map<String, Long> calculerRepartitionPriorite() {
        Map<String, Long> repartition = new LinkedHashMap<>();
        repartition.put("HAUTE", interventionRepository.count() > 0 ?
                interventionRepository.countByStatut(StatutIntervention.EN_COURS) : 0L);

        // Requête directe pour chaque priorité
        List<Intervention> toutes = interventionRepository.findAll();
        long haute = toutes.stream().filter(i -> "HAUTE".equals(i.getPriorite().name())).count();
        long moyenne = toutes.stream().filter(i -> "MOYENNE".equals(i.getPriorite().name())).count();
        long basse = toutes.stream().filter(i -> "BASSE".equals(i.getPriorite().name())).count();

        repartition.clear();
        repartition.put("HAUTE", haute);
        repartition.put("MOYENNE", moyenne);
        repartition.put("BASSE", basse);

        return repartition;
    }

    /**
     * Calcule l'évolution mensuelle du nombre d'interventions sur 12 mois.
     */
    private List<Map<String, Object>> calculerEvolutionMensuelle() {
        List<Map<String, Object>> evolution = new ArrayList<>();
        LocalDateTime maintenant = LocalDateTime.now();

        for (int i = 11; i >= 0; i--) {
            LocalDateTime debut = maintenant.minusMonths(i).withDayOfMonth(1)
                    .withHour(0).withMinute(0).withSecond(0);
            LocalDateTime fin = debut.plusMonths(1).minusSeconds(1);

            long count = interventionRepository.findForCalendrier(debut, fin).size();

            Map<String, Object> mois = new LinkedHashMap<>();
            mois.put("mois", debut.getMonthValue());
            mois.put("annee", debut.getYear());
            mois.put("label", debut.getMonth().name().substring(0, 3));
            mois.put("count", count);

            evolution.add(mois);
        }

        return evolution;
    }

    /**
     * Calcule le top 5 des équipements avec le plus d'interventions.
     */
    private List<Map<String, Object>> calculerTopEquipements() {
        List<Intervention> toutes = interventionRepository.findAllWithDetails();

        Map<String, Long> compteurParEquipement = toutes.stream()
                .filter(i -> i.getEquipement() != null)
                .collect(Collectors.groupingBy(
                        i -> i.getEquipement().getNom() + " (" + i.getEquipement().getReference() + ")",
                        Collectors.counting()
                ));

        return compteurParEquipement.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .limit(5)
                .map(entry -> {
                    Map<String, Object> item = new LinkedHashMap<>();
                    item.put("equipement", entry.getKey());
                    item.put("count", entry.getValue());
                    return item;
                })
                .collect(Collectors.toList());
    }
}
