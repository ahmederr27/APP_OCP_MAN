package ma.ocp.gmao.auth;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import ma.ocp.gmao.auth.dto.LoginRequest;
import ma.ocp.gmao.auth.dto.LoginResponse;
import ma.ocp.gmao.auth.dto.RefreshRequest;
import ma.ocp.gmao.common.ApiResponse;
import ma.ocp.gmao.domain.user.User;
import ma.ocp.gmao.domain.user.dto.UserDto;
import ma.ocp.gmao.domain.user.UserMapper;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/**
 * Contrôleur d'authentification.
 * Gère la connexion, déconnexion, renouvellement de token et profil utilisateur.
 */
@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
@Tag(name = "Authentification", description = "Endpoints de connexion et gestion des tokens JWT")
public class AuthController {

    private final AuthService authService;
    private final UserMapper userMapper;

    /**
     * Connexion avec email et mot de passe.
     * Retourne les tokens JWT et les informations de l'utilisateur.
     */
    @PostMapping("/login")
    @Operation(summary = "Connexion", description = "Authentifie un utilisateur et retourne les tokens JWT")
    public ResponseEntity<ApiResponse<LoginResponse>> login(
            @Valid @RequestBody LoginRequest request) {
        LoginResponse response = authService.login(request);
        return ResponseEntity.ok(ApiResponse.success("Connexion réussie", response));
    }

    /**
     * Déconnexion de l'utilisateur.
     * Côté serveur stateless - le client doit supprimer ses tokens localement.
     */
    @PostMapping("/logout")
    @Operation(summary = "Déconnexion", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ApiResponse<Void>> logout() {
        // Avec JWT stateless, la déconnexion est gérée côté client
        // Le token sera invalide après son expiration
        return ResponseEntity.ok(ApiResponse.success("Déconnexion réussie"));
    }

    /**
     * Renouvellement du token d'accès avec un refresh token valide.
     */
    @PostMapping("/refresh")
    @Operation(summary = "Renouvellement du token", description = "Génère un nouveau token d'accès")
    public ResponseEntity<ApiResponse<LoginResponse>> refresh(
            @Valid @RequestBody RefreshRequest request) {
        LoginResponse response = authService.refresh(request);
        return ResponseEntity.ok(ApiResponse.success("Token renouvelé avec succès", response));
    }

    /**
     * Récupère les informations de l'utilisateur actuellement connecté.
     */
    @GetMapping("/me")
    @Operation(summary = "Profil utilisateur connecté", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<ApiResponse<UserDto>> getCurrentUser(
            @AuthenticationPrincipal User user) {
        UserDto userDto = userMapper.toDto(user);
        return ResponseEntity.ok(ApiResponse.success("Profil récupéré", userDto));
    }
}
