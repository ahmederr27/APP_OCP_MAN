package ma.ocp.gmao.domain.message.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * DTO pour les messages du chat interne.
 */
@Data
@Builder
public class MessageDto {
    private UUID id;
    private UUID expediteurId;
    private String expediteurNom;
    private String expediteurAvatar;
    private UUID destinataireId;
    private String destinataireNom;
    private String contenu;
    private boolean lu;
    private LocalDateTime createdAt;
}
