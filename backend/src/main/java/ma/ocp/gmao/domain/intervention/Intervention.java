package ma.ocp.gmao.domain.intervention;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;
import ma.ocp.gmao.common.BaseEntity;
import ma.ocp.gmao.domain.equipement.Equipement;
import ma.ocp.gmao.domain.user.User;

import java.time.LocalDateTime;

/**
 * Entité représentant une intervention de maintenance sur un équipement.
 * Cycle de vie : EN_ATTENTE -> EN_COURS -> TERMINE / ANNULE
 */
@Entity
@Table(name = "interventions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
public class Intervention extends BaseEntity {

    /** Titre court de l'intervention */
    @Column(name = "titre", nullable = false, length = 300)
    private String titre;

    /** Description détaillée du problème et des actions à effectuer */
    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    /** Statut actuel de l'intervention */
    @Enumerated(EnumType.STRING)
    @Column(name = "statut", nullable = false, length = 20)
    @Builder.Default
    private StatutIntervention statut = StatutIntervention.EN_ATTENTE;

    /** Niveau de priorité */
    @Enumerated(EnumType.STRING)
    @Column(name = "priorite", nullable = false, length = 10)
    @Builder.Default
    private PrioriteIntervention priorite = PrioriteIntervention.MOYENNE;

    /** Équipement concerné par l'intervention */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "equipement_id", nullable = false)
    private Equipement equipement;

    /** Technicien assigné à l'exécution */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "technicien_id")
    private User technicien;

    /** Ingénieur responsable de l'intervention */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ingenieur_id")
    private User ingenieur;

    /** Date et heure de début effectif de l'intervention */
    @Column(name = "date_debut")
    private LocalDateTime dateDebut;

    /** Date et heure de fin effectif de l'intervention */
    @Column(name = "date_fin")
    private LocalDateTime dateFin;

    /** Durée estimée en heures */
    @Column(name = "duree_estimee")
    private Integer dureeEstimee;

    /** Rapport de fin d'intervention */
    @Column(name = "rapport", columnDefinition = "TEXT")
    private String rapport;
}
