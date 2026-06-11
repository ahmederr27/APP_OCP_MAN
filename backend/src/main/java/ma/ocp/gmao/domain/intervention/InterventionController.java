package ma.ocp.gmao.domain.intervention;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import ma.ocp.gmao.common.ApiResponse;
import ma.ocp.gmao.common.PageResponse;
import ma.ocp.gmao.domain.intervention.dto.CreateInterventionRequest;
import ma.ocp.gmao.domain.intervention.dto.InterventionDto;
import ma.ocp.gmao.domain.rapport.RapportService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import ma.ocp.gmao.domain.user.User;

import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Contrôleur REST pour la gestion des interventions de maintenance.
 */
@RestController
@RequestMapping("/api/v1/interventions")
@RequiredArgsConstructor
@Tag(name = "Interventions", description = "Gestion des interventions de maintenance")
@SecurityRequirement(name = "bearerAuth")
public class InterventionController {

    private final InterventionService interventionService;
    private final RapportService rapportService;

    /**
     * Liste toutes les interventions avec pagination et filtrage.
     * Les techniciens ne voient que leurs interventions.
     */
    @GetMapping
    @Operation(summary = "Liste des interventions")
    public ResponseEntity<ApiResponse<PageResponse<InterventionDto>>> getAllInterventions(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) StatutIntervention statut,
            @RequestParam(required = false) PrioriteIntervention priorite,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) UUID technicienId,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir,
            @AuthenticationPrincipal User currentUser) {

        PageResponse<InterventionDto> result;

        // Les techniciens ne voient que leurs propres interventions
        if (currentUser.getRole().name().equals("TECHNICIEN")) {
            result = interventionService.getInterventionsByTechnicien(
                    currentUser.getId(), page, size, sortBy, sortDir);
        } else {
            result = interventionService.getAllInterventions(
                    page, size, statut, priorite, search, technicienId, sortBy, sortDir);
        }

        return ResponseEntity.ok(ApiResponse.success("Interventions récupérées", result));
    }

    /**
     * Récupère une intervention par son identifiant.
     */
    @GetMapping("/{id}")
    @Operation(summary = "Détail d'une intervention")
    public ResponseEntity<ApiResponse<InterventionDto>> getInterventionById(@PathVariable UUID id) {
        InterventionDto intervention = interventionService.getInterventionById(id);
        return ResponseEntity.ok(ApiResponse.success("Intervention récupérée", intervention));
    }

    /**
     * Crée une nouvelle intervention.
     * Accès : ADMIN, INGENIEUR (RESPONSABLE = validation uniquement, pas de création)
     */
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'INGENIEUR')")
    @Operation(summary = "Créer une intervention")
    public ResponseEntity<ApiResponse<InterventionDto>> createIntervention(
            @Valid @RequestBody CreateInterventionRequest request) {
        InterventionDto created = interventionService.createIntervention(request);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Intervention créée avec succès", created));
    }

    /**
     * Met à jour une intervention existante.
     * Accès : ADMIN, INGENIEUR
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'INGENIEUR')")
    @Operation(summary = "Mettre à jour une intervention")
    public ResponseEntity<ApiResponse<InterventionDto>> updateIntervention(
            @PathVariable UUID id,
            @Valid @RequestBody CreateInterventionRequest request) {
        InterventionDto updated = interventionService.updateIntervention(id, request);
        return ResponseEntity.ok(ApiResponse.success("Intervention mise à jour", updated));
    }

    /**
     * Change le statut d'une intervention.
     * Les techniciens peuvent changer le statut de leurs interventions.
     */
    @PatchMapping("/{id}/statut")
    @Operation(summary = "Changer le statut d'une intervention")
    public ResponseEntity<ApiResponse<InterventionDto>> changerStatut(
            @PathVariable UUID id,
            @RequestBody Map<String, String> body) {
        StatutIntervention statut = StatutIntervention.valueOf(body.get("statut"));
        InterventionDto updated = interventionService.changerStatut(id, statut);
        return ResponseEntity.ok(ApiResponse.success("Statut mis à jour", updated));
    }

    /**
     * Supprime une intervention.
     * Accès : ADMIN uniquement
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Supprimer une intervention")
    public ResponseEntity<ApiResponse<Void>> deleteIntervention(@PathVariable UUID id) {
        interventionService.deleteIntervention(id);
        return ResponseEntity.ok(ApiResponse.success("Intervention supprimée"));
    }

    /**
     * Récupère les interventions pour le calendrier d'un mois donné.
     */
    @GetMapping("/calendrier")
    @Operation(summary = "Calendrier des interventions")
    public ResponseEntity<ApiResponse<List<InterventionDto>>> getCalendrier(
            @RequestParam int mois,
            @RequestParam int annee) {
        List<InterventionDto> interventions = interventionService.getInterventionsCalendrier(mois, annee);
        return ResponseEntity.ok(ApiResponse.success("Calendrier récupéré", interventions));
    }

    /**
     * Exporte les interventions en fichier Excel.
     * Accès : ADMIN, RESPONSABLE, INGENIEUR
     */
    @GetMapping("/export/excel")
    @PreAuthorize("hasAnyRole('ADMIN', 'RESPONSABLE', 'INGENIEUR')")
    @Operation(summary = "Export Excel des interventions")
    public ResponseEntity<byte[]> exportExcel() {
        byte[] data = rapportService.exportInterventionsExcel();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"interventions.xlsx\"")
                .contentType(MediaType.parseMediaType(
                        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(data);
    }

    /**
     * Exporte les interventions en fichier PDF.
     * Accès : ADMIN, RESPONSABLE, INGENIEUR
     */
    @GetMapping("/export/pdf")
    @PreAuthorize("hasAnyRole('ADMIN', 'RESPONSABLE', 'INGENIEUR')")
    @Operation(summary = "Export PDF des interventions")
    public ResponseEntity<byte[]> exportPdf() {
        byte[] data = rapportService.exportInterventionsPdf();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"interventions.pdf\"")
                .contentType(MediaType.APPLICATION_PDF)
                .body(data);
    }
}
