package ma.ocp.gmao.domain.intervention.dto;

import lombok.Data;
import ma.ocp.gmao.domain.equipement.dto.EquipementDto;
import ma.ocp.gmao.domain.intervention.PrioriteIntervention;
import ma.ocp.gmao.domain.intervention.StatutIntervention;
import ma.ocp.gmao.domain.user.dto.UserDto;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * DTO de transfert pour les données d'une intervention de maintenance.
 */
@Data
public class InterventionDto {

    /** Identifiant unique */
    private UUID id;

    /** Titre de l'intervention */
    private String titre;

    /** Description détaillée */
    private String description;

    /** Statut actuel */
    private StatutIntervention statut;

    /** Niveau de priorité */
    private PrioriteIntervention priorite;

    /** Équipement concerné */
    private EquipementDto equipement;

    /** Technicien assigné */
    private UserDto technicien;

    /** Ingénieur responsable */
    private UserDto ingenieur;

    /** Date de début effectif */
    private LocalDateTime dateDebut;

    /** Date de fin effectif */
    private LocalDateTime dateFin;

    /** Durée estimée en heures */
    private Integer dureeEstimee;

    /** Rapport de fin d'intervention */
    private String rapport;

    /** Date de création */
    private LocalDateTime createdAt;

    /** Date de mise à jour */
    private LocalDateTime updatedAt;
}
