package ma.ocp.gmao.auth.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

/**
 * Requête de renouvellement du token d'accès avec un refresh token valide.
 */
@Data
public class RefreshRequest {

    /** Refresh token JWT à valider pour obtenir un nouveau token d'accès */
    @NotBlank(message = "Le refresh token est obligatoire")
    private String refreshToken;
}
