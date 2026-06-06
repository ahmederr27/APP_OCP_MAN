package ma.ocp.gmao.domain.equipement.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;
import ma.ocp.gmao.domain.equipement.StatutEquipement;

import java.time.LocalDate;

/**
 * Requête de création ou mise à jour d'un équipement industriel.
 */
@Data
public class CreateEquipementRequest {

    /** Nom descriptif de l'équipement - obligatoire */
    @NotBlank(message = "Le nom est obligatoire")
    @Size(max = 200, message = "Le nom ne peut pas dépasser 200 caractères")
    private String nom;

    /** Référence unique (ex: CB-01) - obligatoire */
    @NotBlank(message = "La référence est obligatoire")
    @Size(max = 100, message = "La référence ne peut pas dépasser 100 caractères")
    private String reference;

    /** Catégorie de l'équipement */
    @Size(max = 100, message = "La catégorie ne peut pas dépasser 100 caractères")
    private String categorie;

    /** Localisation dans l'usine */
    @Size(max = 200, message = "La localisation ne peut pas dépasser 200 caractères")
    private String localisation;

    /** Statut opérationnel */
    private StatutEquipement statut;

    /** Fabricant */
    @Size(max = 100, message = "La marque ne peut pas dépasser 100 caractères")
    private String marque;

    /** Modèle */
    @Size(max = 100, message = "Le modèle ne peut pas dépasser 100 caractères")
    private String modele;

    /** Date d'installation */
    private LocalDate dateInstallation;

    /** URL de l'image */
    private String image;

    /** Description technique */
    private String description;
}
