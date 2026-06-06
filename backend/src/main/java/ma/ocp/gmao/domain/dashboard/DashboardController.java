package ma.ocp.gmao.domain.dashboard;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import ma.ocp.gmao.common.ApiResponse;
import ma.ocp.gmao.domain.dashboard.dto.KpiDto;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Contrôleur REST pour le tableau de bord GMAO.
 * Fournit les KPIs et statistiques temps réel.
 */
@RestController
@RequestMapping("/api/v1/dashboard")
@RequiredArgsConstructor
@Tag(name = "Dashboard", description = "Tableau de bord avec KPIs et statistiques")
@SecurityRequirement(name = "bearerAuth")
public class DashboardController {

    private final DashboardService dashboardService;

    /**
     * Récupère tous les KPIs du dashboard.
     * Accès : ADMIN, RESPONSABLE, INGENIEUR
     */
    @GetMapping("/kpis")
    @PreAuthorize("hasAnyRole('ADMIN', 'RESPONSABLE', 'INGENIEUR')")
    @Operation(summary = "KPIs du dashboard",
               description = "Retourne les indicateurs clés de performance : interventions, équipements, stock, MTTR")
    public ResponseEntity<ApiResponse<KpiDto>> getKpis() {
        KpiDto kpis = dashboardService.getKpis();
        return ResponseEntity.ok(ApiResponse.success("KPIs récupérés", kpis));
    }

    /**
     * Récupère les données graphiques pour le dashboard.
     * Accès : ADMIN, RESPONSABLE, INGENIEUR
     */
    @GetMapping("/graphiques")
    @PreAuthorize("hasAnyRole('ADMIN', 'RESPONSABLE', 'INGENIEUR')")
    @Operation(summary = "Données graphiques du dashboard")
    public ResponseEntity<ApiResponse<KpiDto>> getGraphiques() {
        // Les graphiques sont inclus dans les KPIs
        KpiDto kpis = dashboardService.getKpis();
        return ResponseEntity.ok(ApiResponse.success("Données graphiques récupérées", kpis));
    }

    /**
     * Calcule le MTTR (Mean Time To Repair) en heures.
     * Accès : ADMIN, RESPONSABLE, INGENIEUR
     */
    @GetMapping("/mttr")
    @PreAuthorize("hasAnyRole('ADMIN', 'RESPONSABLE', 'INGENIEUR')")
    @Operation(summary = "MTTR - Temps moyen de réparation",
               description = "Calcule le Mean Time To Repair en heures sur les 90 derniers jours")
    public ResponseEntity<ApiResponse<Double>> getMttr() {
        double mttr = dashboardService.calculerMttr(
                java.time.LocalDateTime.now().minusDays(90));
        return ResponseEntity.ok(ApiResponse.success("MTTR calculé", Math.round(mttr * 10.0) / 10.0));
    }
}
