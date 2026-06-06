package ma.ocp.gmao.domain.stock;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import ma.ocp.gmao.common.ApiResponse;
import ma.ocp.gmao.common.PageResponse;
import ma.ocp.gmao.domain.rapport.RapportService;
import ma.ocp.gmao.domain.stock.dto.PieceDto;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * Contrôleur REST pour la gestion du stock de pièces de rechange.
 */
@RestController
@RequestMapping("/api/v1/pieces")
@RequiredArgsConstructor
@Tag(name = "Stock", description = "Gestion du stock de pièces de rechange")
@SecurityRequirement(name = "bearerAuth")
public class StockController {

    private final StockService stockService;
    private final RapportService rapportService;

    /**
     * Liste toutes les pièces avec pagination.
     */
    @GetMapping
    @Operation(summary = "Liste des pièces de rechange")
    public ResponseEntity<ApiResponse<PageResponse<PieceDto>>> getAllPieces(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String categorie,
            @RequestParam(required = false) String search) {
        PageResponse<PieceDto> result = stockService.getAllPieces(page, size, categorie, search);
        return ResponseEntity.ok(ApiResponse.success("Pièces récupérées", result));
    }

    /**
     * Récupère une pièce par son identifiant.
     */
    @GetMapping("/{id}")
    @Operation(summary = "Détail d'une pièce")
    public ResponseEntity<ApiResponse<PieceDto>> getPieceById(@PathVariable UUID id) {
        PieceDto piece = stockService.getPieceById(id);
        return ResponseEntity.ok(ApiResponse.success("Pièce récupérée", piece));
    }

    /**
     * Crée une nouvelle pièce de rechange.
     * Accès : ADMIN, INGENIEUR
     */
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'INGENIEUR')")
    @Operation(summary = "Créer une pièce de rechange")
    public ResponseEntity<ApiResponse<PieceDto>> createPiece(@Valid @RequestBody PieceDto request) {
        PieceDto created = stockService.createPiece(request);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Pièce créée avec succès", created));
    }

    /**
     * Met à jour une pièce existante.
     * Accès : ADMIN, INGENIEUR
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'INGENIEUR')")
    @Operation(summary = "Mettre à jour une pièce")
    public ResponseEntity<ApiResponse<PieceDto>> updatePiece(
            @PathVariable UUID id,
            @Valid @RequestBody PieceDto request) {
        PieceDto updated = stockService.updatePiece(id, request);
        return ResponseEntity.ok(ApiResponse.success("Pièce mise à jour", updated));
    }

    /**
     * Supprime une pièce.
     * Accès : ADMIN uniquement
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Supprimer une pièce")
    public ResponseEntity<ApiResponse<Void>> deletePiece(@PathVariable UUID id) {
        stockService.deletePiece(id);
        return ResponseEntity.ok(ApiResponse.success("Pièce supprimée"));
    }

    /**
     * Liste les pièces en stock critique.
     */
    @GetMapping("/stock-critique")
    @Operation(summary = "Pièces en stock critique")
    public ResponseEntity<ApiResponse<List<PieceDto>>> getStockCritique() {
        List<PieceDto> pieces = stockService.getStockCritique();
        return ResponseEntity.ok(ApiResponse.success("Pièces en stock critique", pieces));
    }

    /**
     * Export Excel du stock.
     * Accès : ADMIN, RESPONSABLE, INGENIEUR
     */
    @GetMapping("/export/excel")
    @PreAuthorize("hasAnyRole('ADMIN', 'RESPONSABLE', 'INGENIEUR')")
    @Operation(summary = "Export Excel du stock")
    public ResponseEntity<byte[]> exportExcel() {
        byte[] data = rapportService.exportStockExcel();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"stock-pieces.xlsx\"")
                .contentType(MediaType.parseMediaType(
                        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(data);
    }

    /**
     * Liste toutes les catégories de pièces.
     */
    @GetMapping("/categories")
    @Operation(summary = "Catégories de pièces")
    public ResponseEntity<ApiResponse<List<String>>> getCategories() {
        List<String> categories = stockService.getAllCategories();
        return ResponseEntity.ok(ApiResponse.success("Catégories récupérées", categories));
    }
}
