package ma.ocp.gmao.domain.intervention;

/**
 * Enumération des niveaux de priorité pour une intervention de maintenance.
 */
public enum PrioriteIntervention {
    /** Intervention critique - équipement arrêté, impact production immédiat */
    HAUTE,

    /** Intervention importante - dégradation de performance */
    MOYENNE,

    /** Intervention planifiée - maintenance préventive */
    BASSE
}
