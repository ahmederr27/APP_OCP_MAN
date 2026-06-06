package ma.ocp.gmao.domain.message;

import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import ma.ocp.gmao.domain.message.dto.MessageDto;
import ma.ocp.gmao.domain.message.dto.SendMessageRequest;
import ma.ocp.gmao.domain.user.User;
import ma.ocp.gmao.domain.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

/**
 * Service de gestion des messages du chat interne.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class MessageService {

    private final MessageRepository messageRepository;
    private final UserRepository userRepository;

    /**
     * Récupère la conversation entre l'utilisateur courant et un autre utilisateur.
     */
    @Transactional(readOnly = true)
    public List<MessageDto> getConversation(UUID currentUserId, UUID autreUserId) {
        return messageRepository.findConversation(currentUserId, autreUserId)
                .stream()
                .map(this::toDto)
                .toList();
    }

    /**
     * Envoie un message à un destinataire.
     */
    @Transactional
    public MessageDto sendMessage(SendMessageRequest request, String expediteurEmail) {
        User expediteur = userRepository.findByEmailAndActifTrue(expediteurEmail)
                .orElseThrow(() -> new EntityNotFoundException("Expéditeur non trouvé"));

        User destinataire = userRepository.findById(request.getDestinataireId())
                .orElseThrow(() -> new EntityNotFoundException(
                        "Destinataire non trouvé : " + request.getDestinataireId()));

        Message message = Message.builder()
                .expediteur(expediteur)
                .destinataire(destinataire)
                .contenu(request.getContenu())
                .lu(false)
                .build();

        Message saved = messageRepository.save(message);
        log.info("Message envoyé de {} à {}", expediteurEmail, destinataire.getEmail());
        return toDto(saved);
    }

    /**
     * Marque tous les messages d'une conversation comme lus.
     */
    @Transactional
    public void marquerCommeLus(UUID currentUserId, UUID expediteurId) {
        messageRepository.findByDestinataire_IdAndLuFalseOrderByCreatedAtDesc(currentUserId)
                .stream()
                .filter(m -> m.getExpediteur().getId().equals(expediteurId))
                .forEach(m -> {
                    m.setLu(true);
                    messageRepository.save(m);
                });
    }

    /**
     * Nombre de messages non lus pour un utilisateur.
     */
    @Transactional(readOnly = true)
    public long countNonLus(UUID userId) {
        return messageRepository.countByDestinataire_IdAndLuFalse(userId);
    }

    private MessageDto toDto(Message m) {
        return MessageDto.builder()
                .id(m.getId())
                .expediteurId(m.getExpediteur().getId())
                .expediteurNom(m.getExpediteur().getPrenom() + " " + m.getExpediteur().getNom())
                .expediteurAvatar(m.getExpediteur().getAvatar())
                .destinataireId(m.getDestinataire().getId())
                .destinataireNom(m.getDestinataire().getPrenom() + " " + m.getDestinataire().getNom())
                .contenu(m.getContenu())
                .lu(m.isLu())
                .createdAt(m.getCreatedAt())
                .build();
    }
}
