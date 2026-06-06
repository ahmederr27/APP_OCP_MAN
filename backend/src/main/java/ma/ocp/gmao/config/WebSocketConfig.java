package ma.ocp.gmao.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

/**
 * Configuration WebSocket STOMP pour les notifications temps réel et le chat interne.
 * Utilise SockJS comme fallback pour les navigateurs sans support WebSocket natif.
 */
@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    /**
     * Configuration du broker de messages.
     * - /topic : messages broadcast (un vers plusieurs)
     * - /queue : messages point à point (un vers un)
     * - /app  : préfixe pour les destinations côté application
     */
    @Override
    public void configureMessageBroker(MessageBrokerRegistry config) {
        // Destinations des messages sortants vers les clients
        config.enableSimpleBroker("/topic", "/queue");
        // Préfixe pour les messages envoyés vers l'application (côté serveur)
        config.setApplicationDestinationPrefixes("/app");
        // Préfixe pour les messages destinés à un utilisateur spécifique
        config.setUserDestinationPrefix("/user");
    }

    /**
     * Enregistrement des endpoints WebSocket.
     * /ws : endpoint principal avec SockJS comme fallback
     */
    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry.addEndpoint("/ws")
                .setAllowedOriginPatterns("http://localhost:5173", "http://localhost:3000")
                .withSockJS();
    }
}
