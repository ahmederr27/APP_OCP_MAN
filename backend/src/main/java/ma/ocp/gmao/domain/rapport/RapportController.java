package ma.ocp.gmao.domain.rapport;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Contrôleur REST pour la génération de rapports PDF et Excel.
 * Accès réservé aux rôles ADMIN, RESPONSABLE et INGENIEUR.
 */
@RestController
@RequestMapping("/api/v1/rapports")
@RequiredArgsConstructor
@Tag(name = "Rapports", description = "Génération de rapports PDF et Excel")
@SecurityRequirement(name = "bearerAuth")
@PreAuthorize("hasAnyRole('ADMIN', 'RESPONSABLE', 'INGENIEUR')")
public class RapportController {

    private final RapportService rapportService;

    /**
     * Génère et télécharge le rapport des interventions en PDF.
     */
    @GetMapping("/interventions/pdf")
    @Operation(summary = "Rapport interventions PDF",
               description = "Génère un rapport PDF complet des interventions avec iText")
    public ResponseEntity<byte[]> getInterventionsPdf() {
        byte[] data = rapportService.exportInterventionsPdf();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"rapport-interventions.pdf\"")
                .contentType(MediaType.APPLICATION_PDF)
                .body(data);
    }

    /**
     * Génère et télécharge le rapport des interventions en Excel.
     */
    @GetMapping("/interventions/excel")
    @Operation(summary = "Rapport interventions Excel",
               description = "Génère un fichier Excel des interventions avec Apache POI")
    public ResponseEntity<byte[]> getInterventionsExcel() {
        byte[] data = rapportService.exportInterventionsExcel();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"rapport-interventions.xlsx\"")
                .contentType(MediaType.parseMediaType(
                        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(data);
    }

    /**
     * Génère et télécharge le rapport du stock en Excel.
     */
    @GetMapping("/stock/excel")
    @Operation(summary = "Rapport stock Excel",
               description = "Génère un fichier Excel du stock des pièces de rechange avec Apache POI")
    public ResponseEntity<byte[]> getStockExcel() {
        byte[] data = rapportService.exportStockExcel();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"rapport-stock.xlsx\"")
                .contentType(MediaType.parseMediaType(
                        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(data);
    }

    /**
     * Génère et télécharge le rapport des statistiques rapides (KPIs) en PDF.
     */
    @GetMapping("/statistiques/pdf")
    @Operation(summary = "Rapport statistiques PDF",
               description = "Génère un rapport PDF des KPIs et indicateurs de performance")
    public ResponseEntity<byte[]> getStatistiquesPdf() {
        byte[] data = rapportService.exportStatistiquesPdf();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"rapport-statistiques.pdf\"")
                .contentType(MediaType.APPLICATION_PDF)
                .body(data);
    }
}
