package ma.ocp.gmao.domain.user.dto;

import jakarta.validation.constraints.*;
import lombok.Data;
import ma.ocp.gmao.domain.user.Role;

/**
 * Requête de mise à jour d'un utilisateur existant.
 * Le mot de passe est optionnel — vide = pas de changement.
 */
@Data
public class UpdateUserRequest {

    @NotBlank(message = "Le nom est obligatoire")
    @Size(min = 2, max = 100)
    private String nom;

    @NotBlank(message = "Le prénom est obligatoire")
    @Size(min = 2, max = 100)
    private String prenom;

    @NotBlank(message = "L'email est obligatoire")
    @Email(message = "Format d'email invalide")
    private String email;

    @NotNull(message = "Le rôle est obligatoire")
    private Role role;

    @Size(max = 20)
    private String telephone;

    /** Vide = pas de changement de mot de passe. Pattern valide vide ou mot de passe fort. */
    @Pattern(
        regexp = "^$|^(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*()_+\\-=\\[\\]{};':\"\\\\|,.<>\\/?]).{8,}$",
        message = "Le mot de passe doit contenir au moins 8 caractères, une majuscule, un chiffre et un caractère spécial"
    )
    private String password;

    private String avatar;
}
