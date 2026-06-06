package ma.ocp.gmao.domain.equipement;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import ma.ocp.gmao.common.ApiResponse;
import ma.ocp.gmao.common.PageResponse;
import ma.ocp.gmao.domain.equipement.dto.CreateEquipementRequest;
import ma.ocp.gmao.domain.equipement.dto.EquipementDto;
import ma.ocp.gmao.domain.intervention.dto.InterventionDto;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * Contrôleur REST pour la gestion des équipements industriels.
 */
@RestController
@RequestMapping("/api/v1/equipements")
@RequiredArgsConstructor
@Tag(name = "Équipements", description = "Gestion des équipements industriels de la laverie")
@SecurityRequirement(name = "bearerAuth")
public class EquipementController {

    private final EquipementService equipementService;

    /**
     * Liste tous les équipements avec pagination et filtrage.
     */
    @GetMapping
    @Operation(summary = "Liste des équipements")
    public ResponseEntity<ApiResponse<PageResponse<EquipementDto>>> getAllEquipements(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) StatutEquipement statut,
            @RequestParam(required = false) String categorie,
            @RequestParam(required = false) String search) {
        PageResponse<EquipementDto> result = equipementService.getAllEquipements(
                page, size, statut, categorie, search);
        return ResponseEntity.ok(ApiResponse.success("Équipements récupérés", result));
    }

    /**
     * Récupère un équipement par son identifiant.
     */
    @GetMapping("/{id}")
    @Operation(summary = "Détail d'un équipement")
    public ResponseEntity<ApiResponse<EquipementDto>> getEquipementById(@PathVariable UUID id) {
        EquipementDto equipement = equipementService.getEquipementById(id);
        return ResponseEntity.ok(ApiResponse.success("Équipement récupéré", equipement));
    }

    /**
     * Récupère un équipement par scan de QR code (référence).
     */
    @GetMapping("/scan/{reference}")
    @Operation(summary = "Scan QR code équipement")
    public ResponseEntity<ApiResponse<EquipementDto>> getByQrCode(@PathVariable String reference) {
        EquipementDto equipement = equipementService.getEquipementByQrCode(reference);
        return ResponseEntity.ok(ApiResponse.success("Équipement identifié", equipement));
    }

    /**
     * Crée un nouvel équipement.
     * Accès : ADMIN, INGENIEUR
     */
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'INGENIEUR')")
    @Operation(summary = "Créer un équipement")
    public ResponseEntity<ApiResponse<EquipementDto>> createEquipement(
            @Valid @RequestBody CreateEquipementRequest request) {
        EquipementDto created = equipementService.createEquipement(request);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Équipement créé avec succès", created));
    }

    /**
     * Met à jour un équipement existant.
     * Accès : ADMIN, INGENIEUR
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'INGENIEUR')")
    @Operation(summary = "Mettre à jour un équipement")
    public ResponseEntity<ApiResponse<EquipementDto>> updateEquipement(
            @PathVariable UUID id,
            @Valid @RequestBody CreateEquipementRequest request) {
        EquipementDto updated = equipementService.updateEquipement(id, request);
        return ResponseEntity.ok(ApiResponse.success("Équipement mis à jour", updated));
    }

    /**
     * Supprime un équipement.
     * Accès : ADMIN uniquement
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Supprimer un équipement")
    public ResponseEntity<ApiResponse<Void>> deleteEquipement(@PathVariable UUID id) {
        equipementService.deleteEquipement(id);
        return ResponseEntity.ok(ApiResponse.success("Équipement supprimé"));
    }

    /**
     * Récupère l'historique des interventions d'un équipement.
     */
    @GetMapping("/{id}/historique")
    @Operation(summary = "Historique des interventions d'un équipement")
    public ResponseEntity<ApiResponse<List<InterventionDto>>> getHistorique(@PathVariable UUID id) {
        List<InterventionDto> historique = equipementService.getHistoriqueEquipement(id);
        return ResponseEntity.ok(ApiResponse.success("Historique récupéré", historique));
    }

    /**
     * Liste toutes les catégories d'équipements.
     */
    @GetMapping("/categories")
    @Operation(summary = "Liste des catégories d'équipements")
    public ResponseEntity<ApiResponse<List<String>>> getCategories() {
        List<String> categories = equipementService.getAllCategories();
        return ResponseEntity.ok(ApiResponse.success("Catégories récupérées", categories));
    }
}
