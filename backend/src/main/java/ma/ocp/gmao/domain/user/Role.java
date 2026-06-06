package ma.ocp.gmao.domain.user;

/**
 * Enumération des rôles disponibles dans l'application GMAO.
 * Chaque rôle définit les permissions d'accès aux différentes fonctionnalités.
 */
public enum Role {
    /** Administrateur système - accès complet à toutes les fonctionnalités */
    ADMIN,

    /** Responsable maintenance - validation des interventions et consultation */
    RESPONSABLE,

    /** Ingénieur de maintenance - gestion technique et création d'interventions */
    INGENIEUR,

    /** Technicien de terrain - exécution des interventions assignées */
    TECHNICIEN
}
