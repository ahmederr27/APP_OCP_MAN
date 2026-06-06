package ma.ocp.gmao.domain.stock.dto;

import lombok.Builder;
import lombok.Data;
import ma.ocp.gmao.domain.stock.TypeMouvement;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * DTO pour les mouvements de stock (entrées/sorties).
 */
@Data
@Builder
public class MouvementDto {
    private UUID id;
    private UUID pieceId;
    private String pieceReference;
    private String pieceDesignation;
    private TypeMouvement typeMouvement;
    private int quantite;
    private String motif;
    private UUID interventionId;
    private String interventionTitre;
    private UUID userId;
    private String userNomComplet;
    private LocalDateTime dateMouvement;
}
