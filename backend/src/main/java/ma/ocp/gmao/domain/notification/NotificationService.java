package ma.ocp.gmao.domain.notification;

import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import ma.ocp.gmao.common.PageResponse;
import ma.ocp.gmao.domain.notification.dto.NotificationDto;
import ma.ocp.gmao.domain.stock.PieceRechange;
import ma.ocp.gmao.domain.user.Role;
import ma.ocp.gmao.domain.user.User;
import ma.ocp.gmao.domain.user.UserRepository;
import ma.ocp.gmao.websocket.NotificationWebSocket;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

/**
 * Service de gestion des notifications.
 * Crée les notifications système et les envoie en temps réel via WebSocket.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final NotificationWebSocket notificationWebSocket;

    /**
     * Récupère les notifications de l'utilisateur connecté avec pagination.
     */
    @Transactional(readOnly = true)
    public PageResponse<NotificationDto> getNotificationsUtilisateur(UUID userId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<Notification> pageResult = notificationRepository
                .findByDestinataireIdOrderByCreatedAtDesc(userId, pageable);
        return PageResponse.of(pageResult.map(this::toDto));
    }

    /**
     * Marque une notification comme lue.
     */
    @Transactional
    public NotificationDto marquerCommeLue(UUID notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Notification non trouvée : " + notificationId));
        notification.setLu(true);
        return toDto(notificationRepository.save(notification));
    }

    /**
     * Marque toutes les notifications d'un utilisateur comme lues.
     */
    @Transactional
    public int marquerToutesCommeLues(UUID userId) {
        return notificationRepository.markAllAsRead(userId);
    }

    /**
     * Compte les notifications non lues d'un utilisateur.
     */
    @Transactional(readOnly = true)
    public long getNombreNonLues(UUID userId) {
        return notificationRepository.countByDestinataireIdAndLuFalse(userId);
    }

    /**
     * Crée une alerte de stock critique et notifie les gestionnaires.
     * Envoyée à l'ADMIN, RESPONSABLE et INGENIEUR.
     */
    @Transactional
    public void creerAlerteStockCritique(PieceRechange piece) {
        String titre = "Stock critique : " + piece.getDesignation();
        String message = String.format(
                "Le stock de la pièce %s (%s) est inférieur au seuil minimum. " +
                "Quantité actuelle : %d / Seuil : %d.",
                piece.getDesignation(),
                piece.getReference(),
                piece.getQuantiteStock(),
                piece.getSeuilMinimum()
        );

        // Notification pour les administrateurs
        List<User> admins = userRepository.findByRoleAndActifTrue(Role.ADMIN);
        for (User admin : admins) {
            creerEtEnvoyerNotification(titre, message, "ALERTE_STOCK", admin,
                    "/pieces/" + piece.getId());
        }

        // Notification pour les responsables
        List<User> responsables = userRepository.findByRoleAndActifTrue(Role.RESPONSABLE);
        for (User responsable : responsables) {
            creerEtEnvoyerNotification(titre, message, "ALERTE_STOCK", responsable,
                    "/pieces/" + piece.getId());
        }

        log.warn("Alerte stock critique créée pour : {} ({})",
                piece.getDesignation(), piece.getReference());
    }

    /**
     * Crée une notification d'intervention assignée et notifie le technicien.
     */
    @Transactional
    public void notifierAssignationIntervention(String titreIntervention,
                                                 UUID interventionId, User technicien) {
        String titre = "Nouvelle intervention assignée";
        String message = String.format(
                "L'intervention \"%s\" vous a été assignée.", titreIntervention);

        creerEtEnvoyerNotification(titre, message, "INTERVENTION", technicien,
                "/interventions/" + interventionId);
    }

    /**
     * Crée une notification et l'envoie en temps réel via WebSocket.
     */
    @Transactional
    public void creerEtEnvoyerNotification(String titre, String message, String type,
                                            User destinataire, String lien) {
        Notification notification = Notification.builder()
                .titre(titre)
                .message(message)
                .type(type)
                .destinataire(destinataire)
                .lien(lien)
                .lu(false)
                .build();

        Notification saved = notificationRepository.save(notification);

        // Envoi temps réel via WebSocket
        notificationWebSocket.envoyerNotification(destinataire.getId().toString(), toDto(saved));

        log.debug("Notification créée pour {} : {}", destinataire.getEmail(), titre);
    }

    /**
     * Convertit une entité Notification en DTO.
     */
    private NotificationDto toDto(Notification notification) {
        NotificationDto dto = new NotificationDto();
        dto.setId(notification.getId());
        dto.setTitre(notification.getTitre());
        dto.setMessage(notification.getMessage());
        dto.setType(notification.getType());
        dto.setLu(notification.isLu());
        dto.setLien(notification.getLien());
        dto.setCreatedAt(notification.getCreatedAt());
        return dto;
    }
}
