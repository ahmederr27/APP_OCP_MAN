package ma.ocp.gmao.domain.notification;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

/**
 * Repository JPA pour la gestion des notifications.
 */
@Repository
public interface NotificationRepository extends JpaRepository<Notification, UUID> {

    /**
     * Notifications d'un utilisateur spécifique avec pagination
     */
    Page<Notification> findByDestinataireIdOrderByCreatedAtDesc(UUID destinataireId, Pageable pageable);

    /**
     * Notifications non lues d'un utilisateur
     */
    List<Notification> findByDestinataireIdAndLuFalseOrderByCreatedAtDesc(UUID destinataireId);

    /**
     * Compte les notifications non lues d'un utilisateur
     */
    long countByDestinataireIdAndLuFalse(UUID destinataireId);

    /**
     * Marque toutes les notifications d'un utilisateur comme lues
     */
    @Modifying
    @Query("UPDATE Notification n SET n.lu = true WHERE n.destinataire.id = :userId AND n.lu = false")
    int markAllAsRead(@Param("userId") UUID userId);

    /**
     * Notifications globales (sans destinataire spécifique)
     */
    Page<Notification> findByDestinataireIsNullOrderByCreatedAtDesc(Pageable pageable);
}
