package ma.ocp.gmao.domain.stock;

/**
 * Enumération des types de mouvements de stock.
 */
public enum TypeMouvement {
    /** Entrée en stock (réception fournisseur, retour) */
    ENTREE,

    /** Sortie de stock (utilisation en intervention, rebut) */
    SORTIE
}
