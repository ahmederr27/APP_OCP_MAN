package ma.ocp.gmao.domain.stock;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;
import ma.ocp.gmao.common.BaseEntity;
import ma.ocp.gmao.domain.fournisseur.Fournisseur;

import java.math.BigDecimal;

/**
 * Entité représentant une pièce de rechange dans le stock de la laverie.
 * Exemples : roulements SKF, joints, courroies, filtres hydrauliques.
 */
@Entity
@Table(name = "pieces_rechange")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
public class PieceRechange extends BaseEntity {

    /** Référence unique de la pièce (ex: ROUL-SKF-6205) */
    @Column(name = "reference", nullable = false, unique = true, length = 100)
    private String reference;

    /** Désignation complète de la pièce */
    @Column(name = "designation", nullable = false, length = 300)
    private String designation;

    /** Catégorie de la pièce (ex: Roulement, Joint, Courroie) */
    @Column(name = "categorie", length = 100)
    private String categorie;

    /** Quantité disponible en stock */
    @Column(name = "quantite_stock", nullable = false)
    @Builder.Default
    private int quantiteStock = 0;

    /** Seuil minimum de stock déclenchant une alerte */
    @Column(name = "seuil_minimum", nullable = false)
    @Builder.Default
    private int seuilMinimum = 5;

    /** Unité de mesure (unité, mètre, litre, etc.) */
    @Column(name = "unite", length = 50)
    @Builder.Default
    private String unite = "unité";

    /** Prix unitaire en DH */
    @Column(name = "prix_unitaire", precision = 12, scale = 2)
    private BigDecimal prixUnitaire;

    /** Fournisseur habituel de la pièce */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "fournisseur_id")
    private Fournisseur fournisseur;

    /** URL de l'image de la pièce */
    @Column(name = "image", length = 500)
    private String image;

    /**
     * Indique si le stock est en dessous du seuil minimum
     */
    @Transient
    public boolean isStockCritique() {
        return quantiteStock <= seuilMinimum;
    }
}
