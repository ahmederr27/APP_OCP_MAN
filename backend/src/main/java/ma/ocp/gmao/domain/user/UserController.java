package ma.ocp.gmao.domain.user;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import ma.ocp.gmao.common.ApiResponse;
import ma.ocp.gmao.common.PageResponse;
import ma.ocp.gmao.domain.user.dto.CreateUserRequest;
import ma.ocp.gmao.domain.user.dto.UpdateUserRequest;
import ma.ocp.gmao.domain.user.dto.UserDto;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Contrôleur REST pour la gestion des utilisateurs.
 * Réservé aux administrateurs pour la gestion complète.
 */
@RestController
@RequestMapping({"/api/v1/utilisateurs", "/api/v1/users"})
@RequiredArgsConstructor
@Tag(name = "Utilisateurs", description = "Gestion des utilisateurs (Admin uniquement)")
@SecurityRequirement(name = "bearerAuth")
public class UserController {

    private final UserService userService;

    /**
     * Liste tous les utilisateurs avec pagination et recherche.
     * Accès : ADMIN uniquement
     */
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Liste des utilisateurs")
    public ResponseEntity<ApiResponse<PageResponse<UserDto>>> getAllUtilisateurs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String search) {
        PageResponse<UserDto> result = userService.getAllUtilisateurs(page, size, search);
        return ResponseEntity.ok(ApiResponse.success("Utilisateurs récupérés", result));
    }

    /**
     * Récupère un utilisateur par son identifiant.
     * Accès : ADMIN uniquement
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Détail d'un utilisateur")
    public ResponseEntity<ApiResponse<UserDto>> getUtilisateurById(@PathVariable UUID id) {
        UserDto user = userService.getUtilisateurById(id);
        return ResponseEntity.ok(ApiResponse.success("Utilisateur récupéré", user));
    }

    /**
     * Crée un nouvel utilisateur.
     * Accès : ADMIN uniquement
     */
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Créer un utilisateur")
    public ResponseEntity<ApiResponse<UserDto>> createUtilisateur(
            @Valid @RequestBody CreateUserRequest request) {
        UserDto created = userService.createUtilisateur(request);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Utilisateur créé avec succès", created));
    }

    /**
     * Met à jour un utilisateur existant.
     * Accès : ADMIN uniquement
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Mettre à jour un utilisateur")
    public ResponseEntity<ApiResponse<UserDto>> updateUtilisateur(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateUserRequest request) {
        UserDto updated = userService.updateUtilisateur(id, request);
        return ResponseEntity.ok(ApiResponse.success("Utilisateur mis à jour", updated));
    }

    /**
     * Active ou désactive un utilisateur.
     * Accès : ADMIN uniquement
     */
    @PatchMapping("/{id}/actif")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Activer / désactiver un utilisateur")
    public ResponseEntity<ApiResponse<Void>> toggleActif(
            @PathVariable UUID id,
            @RequestBody Map<String, Boolean> body) {
        boolean actif = Boolean.TRUE.equals(body.get("actif"));
        userService.toggleActif(id, actif);
        return ResponseEntity.ok(ApiResponse.success(actif ? "Utilisateur activé" : "Utilisateur désactivé"));
    }

    /**
     * Désactive un utilisateur (suppression logique).
     * Accès : ADMIN uniquement
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Désactiver un utilisateur")
    public ResponseEntity<ApiResponse<Void>> desactiverUtilisateur(@PathVariable UUID id) {
        userService.desactiverUtilisateur(id);
        return ResponseEntity.ok(ApiResponse.success("Utilisateur désactivé"));
    }

    /**
     * Récupère la liste des techniciens actifs.
     * Utilisé pour les listes déroulantes d'assignation.
     */
    @GetMapping("/techniciens")
    @PreAuthorize("hasAnyRole('ADMIN', 'RESPONSABLE', 'INGENIEUR')")
    @Operation(summary = "Liste des techniciens actifs")
    public ResponseEntity<ApiResponse<List<UserDto>>> getTechniciens() {
        List<UserDto> techniciens = userService.getTechniciens();
        return ResponseEntity.ok(ApiResponse.success("Techniciens récupérés", techniciens));
    }

    /**
     * Récupère la liste des ingénieurs actifs.
     */
    @GetMapping("/ingenieurs")
    @PreAuthorize("hasAnyRole('ADMIN', 'RESPONSABLE', 'INGENIEUR')")
    @Operation(summary = "Liste des ingénieurs actifs")
    public ResponseEntity<ApiResponse<List<UserDto>>> getIngenieurs() {
        List<UserDto> ingenieurs = userService.getIngenieurs();
        return ResponseEntity.ok(ApiResponse.success("Ingénieurs récupérés", ingenieurs));
    }
}
