package ma.ocp.gmao.domain.message;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import ma.ocp.gmao.common.ApiResponse;
import ma.ocp.gmao.domain.message.dto.MessageDto;
import ma.ocp.gmao.domain.message.dto.SendMessageRequest;
import ma.ocp.gmao.domain.user.User;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * Contrôleur REST pour le chat interne entre utilisateurs.
 */
@RestController
@RequestMapping("/api/v1/messages")
@RequiredArgsConstructor
@Tag(name = "Messages", description = "Chat interne entre utilisateurs")
@SecurityRequirement(name = "bearerAuth")
public class MessageController {

    private final MessageService messageService;

    /**
     * Récupère la conversation avec un utilisateur donné.
     */
    @GetMapping("/{userId}")
    @Operation(summary = "Conversation avec un utilisateur")
    public ResponseEntity<ApiResponse<List<MessageDto>>> getConversation(
            @PathVariable UUID userId,
            @AuthenticationPrincipal User currentUser) {
        List<MessageDto> messages = messageService.getConversation(currentUser.getId(), userId);
        return ResponseEntity.ok(ApiResponse.success("Messages récupérés", messages));
    }

    /**
     * Envoie un message à un utilisateur.
     */
    @PostMapping
    @Operation(summary = "Envoyer un message")
    public ResponseEntity<ApiResponse<MessageDto>> sendMessage(
            @Valid @RequestBody SendMessageRequest request,
            @AuthenticationPrincipal User currentUser) {
        MessageDto message = messageService.sendMessage(request, currentUser.getEmail());
        return ResponseEntity.ok(ApiResponse.success("Message envoyé", message));
    }

    /**
     * Marque les messages d'un expéditeur comme lus.
     */
    @PatchMapping("/{userId}/lus")
    @Operation(summary = "Marquer les messages comme lus")
    public ResponseEntity<ApiResponse<Void>> marquerCommeLus(
            @PathVariable UUID userId,
            @AuthenticationPrincipal User currentUser) {
        messageService.marquerCommeLus(currentUser.getId(), userId);
        return ResponseEntity.ok(ApiResponse.success("Messages marqués comme lus"));
    }

    /**
     * Nombre de messages non lus pour l'utilisateur courant.
     */
    @GetMapping("/non-lus/count")
    @Operation(summary = "Nombre de messages non lus")
    public ResponseEntity<ApiResponse<Long>> countNonLus(
            @AuthenticationPrincipal User currentUser) {
        long count = messageService.countNonLus(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success("Compteur récupéré", count));
    }
}
