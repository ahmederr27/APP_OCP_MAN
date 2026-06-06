package ma.ocp.gmao.domain.fournisseur;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import ma.ocp.gmao.common.ApiResponse;
import ma.ocp.gmao.common.PageResponse;
import ma.ocp.gmao.domain.fournisseur.dto.FournisseurDto;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

/**
 * Contrôleur REST pour la gestion des fournisseurs.
 */
@RestController
@RequestMapping("/api/v1/fournisseurs")
@RequiredArgsConstructor
@Tag(name = "Fournisseurs", description = "Gestion des fournisseurs de pièces de rechange")
@SecurityRequirement(name = "bearerAuth")
public class FournisseurController {

    private final FournisseurService fournisseurService;

    /**
     * Liste tous les fournisseurs avec pagination.
     */
    @GetMapping
    @Operation(summary = "Liste des fournisseurs")
    public ResponseEntity<ApiResponse<PageResponse<FournisseurDto>>> getAllFournisseurs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String search) {
        PageResponse<FournisseurDto> result = fournisseurService.getAllFournisseurs(page, size, search);
        return ResponseEntity.ok(ApiResponse.success("Fournisseurs récupérés", result));
    }

    /**
     * Récupère un fournisseur par son identifiant.
     */
    @GetMapping("/{id}")
    @Operation(summary = "Détail d'un fournisseur")
    public ResponseEntity<ApiResponse<FournisseurDto>> getFournisseurById(@PathVariable UUID id) {
        FournisseurDto fournisseur = fournisseurService.getFournisseurById(id);
        return ResponseEntity.ok(ApiResponse.success("Fournisseur récupéré", fournisseur));
    }

    /**
     * Crée un nouveau fournisseur.
     * Accès : ADMIN, INGENIEUR
     */
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'INGENIEUR')")
    @Operation(summary = "Créer un fournisseur")
    public ResponseEntity<ApiResponse<FournisseurDto>> createFournisseur(
            @Valid @RequestBody FournisseurDto request) {
        FournisseurDto created = fournisseurService.createFournisseur(request);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Fournisseur créé avec succès", created));
    }

    /**
     * Met à jour un fournisseur existant.
     * Accès : ADMIN, INGENIEUR
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'INGENIEUR')")
    @Operation(summary = "Mettre à jour un fournisseur")
    public ResponseEntity<ApiResponse<FournisseurDto>> updateFournisseur(
            @PathVariable UUID id,
            @Valid @RequestBody FournisseurDto request) {
        FournisseurDto updated = fournisseurService.updateFournisseur(id, request);
        return ResponseEntity.ok(ApiResponse.success("Fournisseur mis à jour", updated));
    }

    /**
     * Supprime un fournisseur.
     * Accès : ADMIN uniquement
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Supprimer un fournisseur")
    public ResponseEntity<ApiResponse<Void>> deleteFournisseur(@PathVariable UUID id) {
        fournisseurService.deleteFournisseur(id);
        return ResponseEntity.ok(ApiResponse.success("Fournisseur supprimé"));
    }
}
