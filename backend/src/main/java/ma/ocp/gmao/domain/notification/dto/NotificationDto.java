package ma.ocp.gmao.domain.notification.dto;

import lombok.Data;
import ma.ocp.gmao.domain.user.dto.UserDto;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * DTO de transfert pour les notifications.
 */
@Data
public class NotificationDto {

    /** Identifiant unique */
    private UUID id;

    /** Titre de la notification */
    private String titre;

    /** Message complet */
    private String message;

    /** Type de notification */
    private String type;

    /** Destinataire */
    private UserDto destinataire;

    /** Indique si la notification a été lue */
    private boolean lu;

    /** Lien vers la ressource */
    private String lien;

    /** Date de création */
    private LocalDateTime createdAt;
}
