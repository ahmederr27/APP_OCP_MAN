package ma.ocp.gmao.domain.user.dto;

import lombok.Data;
import ma.ocp.gmao.domain.user.Role;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * DTO de transfert pour les données utilisateur.
 * Ne contient jamais le mot de passe haché.
 */
@Data
public class UserDto {

    /** Identifiant unique */
    private UUID id;

    /** Nom de famille */
    private String nom;

    /** Prénom */
    private String prenom;

    /** Nom complet (prénom + nom) */
    private String nomComplet;

    /** Adresse email */
    private String email;

    /** Rôle dans le système */
    private Role role;

    /** Numéro de téléphone */
    private String telephone;

    /** URL de l'avatar */
    private String avatar;

    /** Indique si le compte est actif */
    private boolean actif;

    /** Date de création du compte */
    private LocalDateTime createdAt;

    /** Date de dernière mise à jour */
    private LocalDateTime updatedAt;
}
