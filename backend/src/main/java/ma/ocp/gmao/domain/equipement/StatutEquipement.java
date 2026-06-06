package ma.ocp.gmao.domain.equipement;

/**
 * Enumération des statuts possibles pour un équipement industriel.
 */
public enum StatutEquipement {
    /** Équipement en fonctionnement normal */
    ACTIF,

    /** Équipement en panne nécessitant une intervention */
    EN_PANNE,

    /** Équipement en cours de maintenance planifiée */
    MAINTENANCE
}
