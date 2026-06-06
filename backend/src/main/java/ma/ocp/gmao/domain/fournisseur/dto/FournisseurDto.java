package ma.ocp.gmao.domain.fournisseur.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * DTO pour les fournisseurs de pièces de rechange.
 * Utilisé pour la lecture, création et mise à jour.
 */
@Data
public class FournisseurDto {

    /** Identifiant unique */
    private UUID id;

    /** Raison sociale - obligatoire */
    @NotBlank(message = "Le nom est obligatoire")
    @Size(max = 200, message = "Le nom ne peut pas dépasser 200 caractères")
    private String nom;

    /** Nom du contact principal */
    @Size(max = 150, message = "Le contact ne peut pas dépasser 150 caractères")
    private String contact;

    /** Adresse email */
    @Email(message = "Format d'email invalide")
    private String email;

    /** Numéro de téléphone */
    private String telephone;

    /** Adresse postale */
    private String adresse;

    /** Pays */
    private String pays;

    /** Date de création */
    private LocalDateTime createdAt;

    /** Date de mise à jour */
    private LocalDateTime updatedAt;
}
