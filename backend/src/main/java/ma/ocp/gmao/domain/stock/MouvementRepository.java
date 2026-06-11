package ma.ocp.gmao.domain.stock;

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
 * Repository JPA pour la gestion des mouvements de stock.
 */
@Repository
public interface MouvementRepository extends JpaRepository<MouvementStock, UUID> {

    /**
     * Historique des mouvements d'une pièce spécifique
     */
    Page<MouvementStock> findByPieceIdOrderByDateMouvementDesc(UUID pieceId, Pageable pageable);

    /**
     * Mouvements par type (ENTREE ou SORTIE)
     */
    Page<MouvementStock> findByTypeMouvementOrderByDateMouvementDesc(
            TypeMouvement type, Pageable pageable);

    /**
     * Mouvements liés à une intervention
     */
    List<MouvementStock> findByInterventionId(UUID interventionId);

    /**
     * Mouvements dans une plage de dates
     */
    @Query("SELECT m FROM MouvementStock m WHERE m.dateMouvement BETWEEN :debut AND :fin " +
           "ORDER BY m.dateMouvement DESC")
    List<MouvementStock> findByPeriode(
            @Param("debut") LocalDateTime debut,
            @Param("fin") LocalDateTime fin);

    /**
     * Historique paginé de tous les mouvements
     */
    Page<MouvementStock> findAllByOrderByDateMouvementDesc(Pageable pageable);

    /**
     * Supprime tous les mouvements d'une pièce (avant suppression de la pièce)
     */
    void deleteByPieceId(UUID pieceId);
}
