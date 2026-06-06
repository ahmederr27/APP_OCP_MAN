package ma.ocp.gmao.domain.intervention.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;
import ma.ocp.gmao.domain.intervention.PrioriteIntervention;
import ma.ocp.gmao.domain.intervention.StatutIntervention;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Requête de création ou mise à jour d'une intervention de maintenance.
 */
@Data
public class CreateInterventionRequest {

    /** Titre de l'intervention - obligatoire */
    @NotBlank(message = "Le titre est obligatoire")
    @Size(max = 300, message = "Le titre ne peut pas dépasser 300 caractères")
    private String titre;

    /** Description détaillée du problème */
    private String description;

    /** Statut de l'intervention */
    private StatutIntervention statut;

    /** Niveau de priorité */
    private PrioriteIntervention priorite;

    /** Identifiant de l'équipement concerné - obligatoire */
    @NotNull(message = "L'équipement est obligatoire")
    private UUID equipementId;

    /** Identifiant du technicien assigné */
    private UUID technicienId;

    /** Identifiant de l'ingénieur responsable */
    private UUID ingenieurId;

    /** Date et heure de début planifié */
    private LocalDateTime dateDebut;

    /** Date et heure de fin planifié */
    private LocalDateTime dateFin;

    /** Durée estimée en heures */
    private Integer dureeEstimee;

    /** Rapport de fin d'intervention */
    private String rapport;
}
