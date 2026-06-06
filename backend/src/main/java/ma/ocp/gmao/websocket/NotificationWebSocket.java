package ma.ocp.gmao.websocket;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import ma.ocp.gmao.domain.notification.dto.NotificationDto;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.security.Principal;

/**
 * Contrôleur WebSocket pour les notifications temps réel et le chat interne.
 * Utilise STOMP over SockJS pour la communication bidirectionnelle.
 *
 * Destinations :
 * - /topic/notifications : notifications broadcast à tous
 * - /user/{userId}/queue/notifications : notifications pour un utilisateur spécifique
 * - /topic/chat : messages du chat interne
 */
@Slf4j
@Controller
@RequiredArgsConstructor
public class NotificationWebSocket {

    private final SimpMessagingTemplate messagingTemplate;

    /**
     * Envoie une notification à un utilisateur spécifique via WebSocket.
     * Destination : /user/{userId}/queue/notifications
     *
     * @param userId         Identifiant de l'utilisateur destinataire
     * @param notification   DTO de la notification à envoyer
     */
    public void envoyerNotification(String userId, NotificationDto notification) {
        try {
            messagingTemplate.convertAndSendToUser(
                    userId,
                    "/queue/notifications",
                    notification
            );
            log.debug("Notification WebSocket envoyée à l'utilisateur {} : {}",
                    userId, notification.getTitre());
        } catch (Exception e) {
            log.warn("Erreur lors de l'envoi de la notification WebSocket à {} : {}",
                    userId, e.getMessage());
        }
    }

    /**
     * Broadcast une notification à tous les utilisateurs connectés.
     * Destination : /topic/notifications
     *
     * @param notification DTO de la notification broadcast
     */
    public void broadcastNotification(NotificationDto notification) {
        try {
            messagingTemplate.convertAndSend("/topic/notifications", notification);
            log.debug("Notification broadcast envoyée : {}", notification.getTitre());
        } catch (Exception e) {
            log.warn("Erreur lors du broadcast de notification : {}", e.getMessage());
        }
    }

    /**
     * Gestion des messages de chat entrants depuis un client.
     * Le client envoie sur /app/chat, le message est rebroadcasté sur /topic/chat
     */
    @MessageMapping("/chat")
    public void handleChatMessage(@Payload ChatMessage message, Principal principal) {
        log.debug("Message chat reçu de {} vers {}", principal.getName(), message.getDestinataire());
        // Envoi du message au destinataire
        messagingTemplate.convertAndSendToUser(
                message.getDestinataire(),
                "/queue/messages",
                message
        );
    }

    /**
     * Gestion des pings WebSocket (keepalive).
     */
    @MessageMapping("/ping")
    public void handlePing(Principal principal) {
        log.debug("Ping WebSocket reçu de : {}", principal != null ? principal.getName() : "anonyme");
    }

    /**
     * Classe interne représentant un message de chat WebSocket.
     */
    public static class ChatMessage {
        private String expediteur;
        private String destinataire;
        private String contenu;
        private String timestamp;

        public String getExpediteur() { return expediteur; }
        public void setExpediteur(String expediteur) { this.expediteur = expediteur; }
        public String getDestinataire() { return destinataire; }
        public void setDestinataire(String destinataire) { this.destinataire = destinataire; }
        public String getContenu() { return contenu; }
        public void setContenu(String contenu) { this.contenu = contenu; }
        public String getTimestamp() { return timestamp; }
        public void setTimestamp(String timestamp) { this.timestamp = timestamp; }
    }
}
