package ma.ocp.gmao.domain.notification;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import ma.ocp.gmao.common.ApiResponse;
import ma.ocp.gmao.common.PageResponse;
import ma.ocp.gmao.domain.notification.dto.NotificationDto;
import ma.ocp.gmao.domain.user.User;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

/**
 * Contrôleur REST pour la gestion des notifications.
 */
@RestController
@RequestMapping("/api/v1/notifications")
@RequiredArgsConstructor
@Tag(name = "Notifications", description = "Gestion des notifications temps réel")
@SecurityRequirement(name = "bearerAuth")
public class NotificationController {

    private final NotificationService notificationService;

    /**
     * Récupère les notifications de l'utilisateur connecté.
     */
    @GetMapping
    @Operation(summary = "Mes notifications")
    public ResponseEntity<ApiResponse<PageResponse<NotificationDto>>> getMesNotifications(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @AuthenticationPrincipal User currentUser) {
        PageResponse<NotificationDto> result = notificationService
                .getNotificationsUtilisateur(currentUser.getId(), page, size);
        return ResponseEntity.ok(ApiResponse.success("Notifications récupérées", result));
    }

    /**
     * Compte les notifications non lues.
     */
    @GetMapping("/non-lues/count")
    @Operation(summary = "Nombre de notifications non lues")
    public ResponseEntity<ApiResponse<Long>> getNombreNonLues(
            @AuthenticationPrincipal User currentUser) {
        long count = notificationService.getNombreNonLues(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success("Nombre de notifications non lues", count));
    }

    /**
     * Marque une notification comme lue.
     */
    @PatchMapping("/{id}/lu")
    @Operation(summary = "Marquer une notification comme lue")
    public ResponseEntity<ApiResponse<NotificationDto>> marquerCommeLue(@PathVariable UUID id) {
        NotificationDto notification = notificationService.marquerCommeLue(id);
        return ResponseEntity.ok(ApiResponse.success("Notification marquée comme lue", notification));
    }

    /**
     * Marque toutes les notifications comme lues.
     */
    @PatchMapping("/marquer-tout-lu")
    @Operation(summary = "Marquer toutes les notifications comme lues")
    public ResponseEntity<ApiResponse<Integer>> marquerToutesCommeLues(
            @AuthenticationPrincipal User currentUser) {
        int count = notificationService.marquerToutesCommeLues(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(
                count + " notification(s) marquée(s) comme lue(s)", count));
    }
}
