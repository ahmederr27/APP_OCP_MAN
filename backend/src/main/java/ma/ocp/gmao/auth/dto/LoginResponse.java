package ma.ocp.gmao.auth.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import ma.ocp.gmao.domain.user.Role;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Réponse de connexion contenant les tokens JWT et les informations de l'utilisateur.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LoginResponse {

    /** Token d'accès JWT */
    private String accessToken;

    /** Refresh token pour renouveler le token d'accès */
    private String refreshToken;

    /** Type de token (toujours "Bearer") */
    @Builder.Default
    private String tokenType = "Bearer";

    /** Objet utilisateur complet (structure attendue par le frontend) */
    private UserInfo user;

    /**
     * Informations complètes de l'utilisateur connecté.
     * Aligné avec le type User TypeScript du frontend.
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UserInfo {
        private UUID id;
        private String nom;
        private String prenom;
        private String nomComplet;
        private String email;
        private Role role;
        private String telephone;
        private String avatar;
        private boolean actif;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
    }
}
