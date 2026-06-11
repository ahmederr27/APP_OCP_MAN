package ma.ocp.gmao.domain.stock;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import ma.ocp.gmao.common.ApiResponse;
import ma.ocp.gmao.common.PageResponse;
import ma.ocp.gmao.domain.stock.dto.AlerteStockDto;
import ma.ocp.gmao.domain.stock.dto.MouvementDto;
import ma.ocp.gmao.domain.stock.dto.MouvementRequest;
import ma.ocp.gmao.domain.stock.dto.PieceDto;
import ma.ocp.gmao.domain.user.User;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Contrôleur REST pour les mouvements de stock (entrées/sorties/historique/alertes).
 * Mappé sur /api/v1/stock conformément aux spécifications frontend.
 */
@RestController
@RequestMapping("/api/v1/stock")
@RequiredArgsConstructor
@Tag(name = "Mouvements de stock", description = "Entrées, sorties et historique du stock")
@SecurityRequirement(name = "bearerAuth")
public class StockMovementController {

    private final StockService stockService;

    /**
     * Enregistre une entrée en stock.
     * Accès : ADMIN, INGENIEUR (les techniciens ne peuvent pas faire d'entrées)
     */
    @PostMapping("/entree")
    @PreAuthorize("hasAnyRole('ADMIN', 'INGENIEUR')")
    @Operation(summary = "Entrée en stock")
    public ResponseEntity<ApiResponse<PieceDto>> entreeStock(
            @Valid @RequestBody MouvementRequest request,
            @AuthenticationPrincipal User currentUser) {
        PieceDto piece = stockService.entreeStock(request, currentUser.getEmail());
        return ResponseEntity.ok(ApiResponse.success("Entrée en stock enregistrée", piece));
    }

    /**
     * Enregistre une sortie de stock.
     * Accès : ADMIN, INGENIEUR, TECHNICIEN (déclarer pièces utilisées)
     */
    @PostMapping("/sortie")
    @PreAuthorize("hasAnyRole('ADMIN', 'INGENIEUR', 'TECHNICIEN')")
    @Operation(summary = "Sortie de stock")
    public ResponseEntity<ApiResponse<PieceDto>> sortieStock(
            @Valid @RequestBody MouvementRequest request,
            @AuthenticationPrincipal User currentUser) {
        PieceDto piece = stockService.sortieStock(request, currentUser.getEmail());
        return ResponseEntity.ok(ApiResponse.success("Sortie de stock enregistrée", piece));
    }

    /**
     * Historique paginé des mouvements de stock.
     */
    @GetMapping("/historique")
    @Operation(summary = "Historique des mouvements de stock")
    public ResponseEntity<ApiResponse<PageResponse<MouvementDto>>> getHistorique(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        PageResponse<MouvementDto> result = stockService.getHistoriqueStock(page, size);
        return ResponseEntity.ok(ApiResponse.success("Historique récupéré", result));
    }

    /**
     * Alertes de stock critique.
     */
    @GetMapping("/alertes")
    @Operation(summary = "Alertes de stock critique")
    public ResponseEntity<ApiResponse<List<AlerteStockDto>>> getAlertes() {
        List<AlerteStockDto> alertes = stockService.getAlertesStock();
        return ResponseEntity.ok(ApiResponse.success("Alertes de stock récupérées", alertes));
    }
}
