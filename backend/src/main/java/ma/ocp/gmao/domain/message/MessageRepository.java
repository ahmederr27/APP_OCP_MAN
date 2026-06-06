package ma.ocp.gmao.domain.message;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

/**
 * Repository JPA pour les messages du chat interne.
 */
@Repository
public interface MessageRepository extends JpaRepository<Message, UUID> {

    /**
     * Récupère la conversation entre deux utilisateurs, triée par date.
     */
    @Query("""
        SELECT m FROM Message m
        WHERE (m.expediteur.id = :userId1 AND m.destinataire.id = :userId2)
           OR (m.expediteur.id = :userId2 AND m.destinataire.id = :userId1)
        ORDER BY m.createdAt ASC
        """)
    List<Message> findConversation(
            @Param("userId1") UUID userId1,
            @Param("userId2") UUID userId2);

    /**
     * Compte les messages non lus reçus par un utilisateur.
     */
    long countByDestinataire_IdAndLuFalse(UUID destinataireId);

    /**
     * Récupère les messages non lus reçus par un utilisateur.
     */
    List<Message> findByDestinataire_IdAndLuFalseOrderByCreatedAtDesc(UUID destinataireId);
}
