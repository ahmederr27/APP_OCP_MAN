package ma.ocp.gmao.domain.notification;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;
import ma.ocp.gmao.common.BaseEntity;
import ma.ocp.gmao.domain.user.User;

/**
 * Entité représentant une notification dans le système GMAO.
 * Peut être une alerte de stock critique, une nouvelle intervention, etc.
 */
@Entity
@Table(name = "notifications")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
public class Notification extends BaseEntity {

    /** Titre court de la notification */
    @Column(name = "titre", nullable = false, length = 300)
    private String titre;

    /** Message complet de la notification */
    @Column(name = "message", nullable = false, columnDefinition = "TEXT")
    private String message;

    /** Type de notification (ALERTE_STOCK, INTERVENTION, SYSTEME, etc.) */
    @Column(name = "type", nullable = false, length = 50)
    @Builder.Default
    private String type = "INFO";

    /** Utilisateur destinataire de la notification */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "destinataire_id")
    private User destinataire;

    /** Indique si la notification a été lue */
    @Column(name = "lu", nullable = false)
    @Builder.Default
    private boolean lu = false;

    /** Lien vers la ressource concernée */
    @Column(name = "lien", length = 500)
    private String lien;
}
