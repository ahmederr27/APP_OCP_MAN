package ma.ocp.gmao.domain.dashboard.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

/**
 * DTO agrégé des KPIs (indicateurs clés de performance) pour le dashboard.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class KpiDto {

    // -----------------------------------------------
    // KPIs Interventions
    // -----------------------------------------------

    /** Nombre total d'interventions */
    private long totalInterventions;

    /** Interventions en attente */
    private long interventionsEnAttente;

    /** Interventions en cours */
    private long interventionsEnCours;

    /** Interventions terminées */
    private long interventionsTerminees;

    /** Interventions annulées */
    private long interventionsAnnulees;

    /** MTTR - Temps moyen de réparation en heures */
    private double mttr;

    /** Taux de résolution (interventions terminées / total) en % */
    private double tauxResolution;

    // -----------------------------------------------
    // KPIs Équipements
    // -----------------------------------------------

    /** Nombre total d'équipements */
    private long totalEquipements;

    /** Équipements actifs */
    private long equipementsActifs;

    /** Équipements en panne */
    private long equipementsEnPanne;

    /** Équipements en maintenance */
    private long equipementsMaintenance;

    /** Taux de disponibilité des équipements en % */
    private double disponibilite;

    // -----------------------------------------------
    // KPIs Stock
    // -----------------------------------------------

    /** Nombre total de pièces de rechange */
    private long totalPieces;

    /** Pièces en stock critique */
    private long piecesStockCritique;

    /** Valeur totale du stock en DH */
    private double valeurStockTotal;

    /** MTTF - Mean Time To Failure en heures */
    private double mttf;

    // -----------------------------------------------
    // Graphiques
    // -----------------------------------------------

    /** Répartition des interventions par statut */
    private Map<String, Long> interventionsParStatut;

    /** Répartition des interventions par priorité */
    private Map<String, Long> interventionsParPriorite;

    /** Évolution mensuelle des interventions (12 derniers mois) */
    private List<Map<String, Object>> evolutionMensuelle;

    /** Top 5 équipements avec le plus d'interventions */
    private List<Map<String, Object>> topEquipements;
}
