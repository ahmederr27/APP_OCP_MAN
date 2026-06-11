package ma.ocp.gmao.domain.stock;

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
 * Repository JPA pour la gestion des pièces de rechange.
 */
@Repository
public interface PieceRepository extends JpaRepository<PieceRechange, UUID> {

    /**
     * Recherche une pièce par sa référence
     */
    Optional<PieceRechange> findByReference(String reference);

    /**
     * Vérifie si une référence est déjà utilisée
     */
    boolean existsByReference(String reference);

    /**
     * Filtre par catégorie avec pagination
     */
    Page<PieceRechange> findByCategorie(String categorie, Pageable pageable);

    /**
     * Recherche par référence, désignation ou catégorie
     */
    @Query("SELECT p FROM PieceRechange p WHERE " +
           "LOWER(p.reference) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(p.designation) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(p.categorie) LIKE LOWER(CONCAT('%', :search, '%'))")
    Page<PieceRechange> searchPieces(@Param("search") String search, Pageable pageable);

    /**
     * Liste les pièces en stock critique (quantité <= seuil minimum)
     */
    @Query("SELECT p FROM PieceRechange p WHERE p.quantiteStock <= p.seuilMinimum ORDER BY p.quantiteStock ASC")
    List<PieceRechange> findStockCritique();

    /**
     * Compte les pièces en stock critique
     */
    @Query("SELECT COUNT(p) FROM PieceRechange p WHERE p.quantiteStock <= p.seuilMinimum")
    long countStockCritique();

    /**
     * Liste toutes les catégories distinctes
     */
    @Query("SELECT DISTINCT p.categorie FROM PieceRechange p WHERE p.categorie IS NOT NULL ORDER BY p.categorie")
    List<String> findAllCategories();

    /**
     * Pièces d'un fournisseur spécifique
     */
    Page<PieceRechange> findByFournisseurId(UUID fournisseurId, Pageable pageable);

    /**
     * Calcule la valeur totale du stock (quantité × prix unitaire)
     */
    @Query("SELECT COALESCE(SUM(p.quantiteStock * p.prixUnitaire), 0) FROM PieceRechange p WHERE p.prixUnitaire IS NOT NULL")
    double calculerValeurTotaleStock();
}
