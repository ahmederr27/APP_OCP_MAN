package ma.ocp.gmao.domain.user;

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
 * Repository JPA pour la gestion des utilisateurs.
 */
@Repository
public interface UserRepository extends JpaRepository<User, UUID> {

    /**
     * Recherche un utilisateur actif par email
     */
    Optional<User> findByEmailAndActifTrue(String email);

    /**
     * Vérifie si un email est déjà utilisé
     */
    boolean existsByEmail(String email);

    /**
     * Recherche les utilisateurs par rôle avec pagination
     */
    Page<User> findByRole(Role role, Pageable pageable);

    /**
     * Liste tous les techniciens actifs
     */
    List<User> findByRoleAndActifTrue(Role role);

    /**
     * Recherche de techniciens actifs (pour assignation)
     */
    @Query("SELECT u FROM User u WHERE u.actif = true AND u.role = :role ORDER BY u.nom, u.prenom")
    List<User> findTechniciensActifs(@Param("role") Role role);

    /**
     * Recherche d'utilisateurs par nom, prénom ou email avec pagination
     */
    @Query("SELECT u FROM User u WHERE " +
           "LOWER(u.nom) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(u.prenom) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(u.email) LIKE LOWER(CONCAT('%', :search, '%'))")
    Page<User> searchUtilisateurs(@Param("search") String search, Pageable pageable);

    /**
     * Liste tous les utilisateurs actifs avec pagination
     */
    Page<User> findByActifTrue(Pageable pageable);
}
