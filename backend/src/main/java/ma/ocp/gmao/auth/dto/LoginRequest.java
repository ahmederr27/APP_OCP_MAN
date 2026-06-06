package ma.ocp.gmao.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

/**
 * Requête de connexion avec email et mot de passe.
 */
@Data
public class LoginRequest {

    /** Adresse email de l'utilisateur */
    @NotBlank(message = "L'email est obligatoire")
    @Email(message = "Format d'email invalide")
    private String email;

    /** Mot de passe en clair */
    @NotBlank(message = "Le mot de passe est obligatoire")
    private String password;
}
