package ma.ocp.gmao.domain.message.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.UUID;

/**
 * Requête pour envoyer un message.
 */
@Data
public class SendMessageRequest {

    @NotNull(message = "Le destinataire est obligatoire")
    private UUID destinataireId;

    @NotBlank(message = "Le contenu du message est obligatoire")
    private String contenu;
}
