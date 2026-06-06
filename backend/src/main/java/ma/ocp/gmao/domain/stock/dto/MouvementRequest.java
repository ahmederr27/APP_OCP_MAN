package ma.ocp.gmao.domain.stock.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import ma.ocp.gmao.domain.stock.TypeMouvement;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Requête d'entrée ou sortie de stock d'une pièce de rechange.
 */
@Data
public class MouvementRequest {

    /** Identifiant de la pièce concernée */
    @NotNull(message = "La pièce est obligatoire")
    private UUID pieceId;

    /** Type de mouvement — optionnel, déduit de l'endpoint (/entree ou /sortie) */
    private TypeMouvement typeMouvement;

    /** Quantité à déplacer */
    @NotNull(message = "La quantité est obligatoire")
    @Min(value = 1, message = "La quantité doit être au moins 1")
    private Integer quantite;

    /** Motif du mouvement */
    private String motif;

    /** Identifiant de l'intervention associée (pour les sorties) */
    private UUID interventionId;

    /** Date du mouvement (par défaut maintenant) */
    private LocalDateTime dateMouvement;
}
