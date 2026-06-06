package ma.ocp.gmao.domain.equipement;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Repository JPA pour la gestion des équipements.
 */
@Repository
public interface EquipementRepository extends JpaRepository<Equipement, UUID> {

    /**
     * Recherche un équipement par sa référence (pour scan QR code)
     */
    Optional<Equipement> findByReference(String reference);

    /**
     * Vérifie si une référence est déjà utilisée
     */
    boolean existsByReference(String reference);

    /**
     * Filtre les équipements par statut avec pagination
     */
    Page<Equipement> findByStatut(StatutEquipement statut, Pageable pageable);

    /**
     * Filtre les équipements par catégorie avec pagination
     */
    Page<Equipement> findByCategorie(String categorie, Pageable pageable);

    /**
     * Filtre les équipements par statut et catégorie
     */
    Page<Equipement> findByStatutAndCategorie(StatutEquipement statut, String categorie, Pageable pageable);

    /**
     * Recherche par nom, référence ou localisation
     */
    @Query("SELECT e FROM Equipement e WHERE " +
           "LOWER(e.nom) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(e.reference) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(e.localisation) LIKE LOWER(CONCAT('%', :search, '%'))")
    Page<Equipement> searchEquipements(@Param("search") String search, Pageable pageable);

    /**
     * Compte les équipements en panne
     */
    long countByStatut(StatutEquipement statut);

    /**
     * Liste toutes les catégories distinctes
     */
    @Query("SELECT DISTINCT e.categorie FROM Equipement e WHERE e.categorie IS NOT NULL ORDER BY e.categorie")
    List<String> findAllCategories();

    /**
     * Équipements en panne pour le dashboard
     */
    List<Equipement> findByStatut(StatutEquipement statut);
}
