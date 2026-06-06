package ma.ocp.gmao.domain.user.dto;

import jakarta.validation.constraints.*;
import lombok.Data;
import ma.ocp.gmao.domain.user.Role;

/**
 * Requête de création d'un nouvel utilisateur.
 */
@Data
public class CreateUserRequest {

    /** Nom de famille - obligatoire */
    @NotBlank(message = "Le nom est obligatoire")
    @Size(min = 2, max = 100, message = "Le nom doit contenir entre 2 et 100 caractères")
    private String nom;

    /** Prénom - obligatoire */
    @NotBlank(message = "Le prénom est obligatoire")
    @Size(min = 2, max = 100, message = "Le prénom doit contenir entre 2 et 100 caractères")
    private String prenom;

    /** Email unique - obligatoire */
    @NotBlank(message = "L'email est obligatoire")
    @Email(message = "Format d'email invalide")
    private String email;

    /** Mot de passe - min 8 caractères, doit contenir majuscule, chiffre et caractère spécial */
    @NotBlank(message = "Le mot de passe est obligatoire")
    @Size(min = 8, message = "Le mot de passe doit contenir au moins 8 caractères")
    @Pattern(
        regexp = "^(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*()_+\\-=\\[\\]{};':\"\\\\|,.<>\\/?]).{8,}$",
        message = "Le mot de passe doit contenir au moins une majuscule, un chiffre et un caractère spécial"
    )
    private String password;

    /** Rôle de l'utilisateur */
    @NotNull(message = "Le rôle est obligatoire")
    private Role role;

    /** Numéro de téléphone */
    @Pattern(regexp = "^\\+?[0-9\\s\\-]{8,20}$", message = "Format de téléphone invalide")
    private String telephone;

    /** URL de l'avatar */
    private String avatar;
}
