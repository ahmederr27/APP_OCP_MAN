package ma.ocp.gmao.domain.intervention;

/**
 * Enumération des statuts possibles pour une intervention de maintenance.
 */
public enum StatutIntervention {
    /** Intervention créée mais pas encore démarrée */
    EN_ATTENTE,

    /** Intervention en cours d'exécution */
    EN_COURS,

    /** Intervention terminée avec succès */
    TERMINE,

    /** Intervention annulée */
    ANNULE
}
