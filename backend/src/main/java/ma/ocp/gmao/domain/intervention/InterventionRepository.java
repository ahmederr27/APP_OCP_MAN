package ma.ocp.gmao.domain.intervention;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * Repository JPA pour la gestion des interventions.
 */
@Repository
public interface InterventionRepository extends JpaRepository<Intervention, UUID> {

    /**
     * Filtre par statut avec pagination
     */
    Page<Intervention> findByStatut(StatutIntervention statut, Pageable pageable);

    /**
     * Filtre par priorité avec pagination
     */
    Page<Intervention> findByPriorite(PrioriteIntervention priorite, Pageable pageable);

    /**
     * Filtre par statut et priorité
     */
    Page<Intervention> findByStatutAndPriorite(
            StatutIntervention statut, PrioriteIntervention priorite, Pageable pageable);

    /**
     * Interventions d'un technicien spécifique
     */
    Page<Intervention> findByTechnicienId(UUID technicienId, Pageable pageable);

    /**
     * Interventions d'un équipement (historique des pannes)
     */
    List<Intervention> findByEquipementIdOrderByCreatedAtDesc(UUID equipementId);

    /**
     * Interventions pour le calendrier : celles dont dateDebut est dans la plage,
     * ou celles sans dateDebut dont la createdAt est dans la plage (fallback).
     */
    @Query("SELECT i FROM Intervention i WHERE " +
           "(i.dateDebut >= :debut AND i.dateDebut <= :fin) OR " +
           "(i.dateDebut IS NULL AND i.createdAt >= :debut AND i.createdAt <= :fin)")
    List<Intervention> findForCalendrier(
            @Param("debut") LocalDateTime debut,
            @Param("fin") LocalDateTime fin);

    /**
     * Compte les interventions par statut
     */
    long countByStatut(StatutIntervention statut);

    /**
     * Compte les interventions par technicien et statut
     */
    long countByTechnicienIdAndStatut(UUID technicienId, StatutIntervention statut);

    /**
     * Interventions terminées pour calcul MTTR
     */
    @Query("SELECT i FROM Intervention i WHERE i.statut = 'TERMINE' " +
           "AND i.dateDebut IS NOT NULL AND i.dateFin IS NOT NULL " +
           "AND i.dateDebut >= :depuis")
    List<Intervention> findInterventionsTermineesDepuis(@Param("depuis") LocalDateTime depuis);

    /**
     * Recherche par titre ou description
     */
    @Query("SELECT i FROM Intervention i WHERE " +
           "LOWER(i.titre) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(i.description) LIKE LOWER(CONCAT('%', :search, '%'))")
    Page<Intervention> searchInterventions(@Param("search") String search, Pageable pageable);

    /**
     * Toutes les interventions avec jointures eagerly chargées pour les exports
     */
    @Query("SELECT DISTINCT i FROM Intervention i " +
           "LEFT JOIN FETCH i.equipement " +
           "LEFT JOIN FETCH i.technicien " +
           "LEFT JOIN FETCH i.ingenieur " +
           "ORDER BY i.createdAt DESC")
    List<Intervention> findAllWithDetails();
}
