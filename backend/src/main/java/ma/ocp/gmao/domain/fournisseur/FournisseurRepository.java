package ma.ocp.gmao.domain.fournisseur;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.UUID;

/**
 * Repository JPA pour la gestion des fournisseurs.
 */
@Repository
public interface FournisseurRepository extends JpaRepository<Fournisseur, UUID> {

    /**
     * Vérifie si un fournisseur avec ce nom existe déjà
     */
    boolean existsByNom(String nom);

    /**
     * Recherche par nom, contact ou pays
     */
    @Query("SELECT f FROM Fournisseur f WHERE " +
           "LOWER(f.nom) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(f.contact) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(f.email) LIKE LOWER(CONCAT('%', :search, '%'))")
    Page<Fournisseur> searchFournisseurs(@Param("search") String search, Pageable pageable);
}
