package ma.ocp.gmao.domain.stock;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;
import ma.ocp.gmao.common.BaseEntity;
import ma.ocp.gmao.domain.intervention.Intervention;
import ma.ocp.gmao.domain.user.User;

import java.time.LocalDateTime;

/**
 * Entité représentant un mouvement de stock (entrée ou sortie de pièce de rechange).
 * Assure la traçabilité complète des mouvements de stock.
 */
@Entity
@Table(name = "mouvements_stock")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
public class MouvementStock extends BaseEntity {

    /** Pièce de rechange concernée par le mouvement */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "piece_id", nullable = false)
    private PieceRechange piece;

    /** Type de mouvement (entrée ou sortie) */
    @Enumerated(EnumType.STRING)
    @Column(name = "type_mouvement", nullable = false, length = 10)
    private TypeMouvement typeMouvement;

    /** Quantité déplacée */
    @Column(name = "quantite", nullable = false)
    private int quantite;

    /** Motif du mouvement (réception, utilisation en intervention, rebut, etc.) */
    @Column(name = "motif", length = 500)
    private String motif;

    /** Intervention associée (pour les sorties liées à une intervention) */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "intervention_id")
    private Intervention intervention;

    /** Utilisateur ayant effectué le mouvement */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    /** Date et heure du mouvement */
    @Column(name = "date_mouvement", nullable = false)
    @Builder.Default
    private LocalDateTime dateMouvement = LocalDateTime.now();
}
