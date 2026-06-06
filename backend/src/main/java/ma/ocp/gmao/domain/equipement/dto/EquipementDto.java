package ma.ocp.gmao.domain.equipement.dto;

import lombok.Data;
import ma.ocp.gmao.domain.equipement.StatutEquipement;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * DTO de transfert pour les données d'un équipement industriel.
 */
@Data
public class EquipementDto {

    /** Identifiant unique */
    private UUID id;

    /** Nom descriptif */
    private String nom;

    /** Référence unique (ex: CB-01) */
    private String reference;

    /** Catégorie (ex: Convoyeur, Pompe) */
    private String categorie;

    /** Localisation dans l'usine */
    private String localisation;

    /** Statut opérationnel */
    private StatutEquipement statut;

    /** Fabricant */
    private String marque;

    /** Modèle */
    private String modele;

    /** Date d'installation */
    private LocalDate dateInstallation;

    /** URL de l'image */
    private String image;

    /** Contenu du QR code */
    private String qrCode;

    /** Description technique */
    private String description;

    /** Date de création */
    private LocalDateTime createdAt;

    /** Date de mise à jour */
    private LocalDateTime updatedAt;
}
