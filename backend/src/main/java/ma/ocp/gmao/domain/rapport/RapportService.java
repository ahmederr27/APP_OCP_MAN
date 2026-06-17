package ma.ocp.gmao.domain.rapport;

import com.itextpdf.text.*;
import com.itextpdf.text.pdf.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import ma.ocp.gmao.domain.dashboard.DashboardService;
import ma.ocp.gmao.domain.dashboard.dto.KpiDto;
import ma.ocp.gmao.domain.intervention.Intervention;
import ma.ocp.gmao.domain.intervention.InterventionRepository;
import ma.ocp.gmao.domain.stock.PieceRechange;
import ma.ocp.gmao.domain.stock.PieceRepository;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.format.DateTimeFormatter;
import java.util.List;

/**
 * Service de génération de rapports PDF (iText) et Excel (Apache POI).
 * Exporte les interventions et le stock de pièces de rechange.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class RapportService {

    private final InterventionRepository interventionRepository;
    private final PieceRepository pieceRepository;
    private final DashboardService dashboardService;

    private static final DateTimeFormatter DATE_FORMAT = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");
    private static final DateTimeFormatter DATE_ONLY_FORMAT = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    // Couleurs OCP
    private static final BaseColor COULEUR_HEADER = new BaseColor(0, 85, 140);   // Bleu OCP
    private static final BaseColor COULEUR_LIGNE_PAIRE = new BaseColor(235, 245, 255);

    /**
     * Génère un export Excel des interventions.
     *
     * @return Contenu du fichier Excel en bytes
     */
    @Transactional(readOnly = true)
    public byte[] exportInterventionsExcel() {
        List<Intervention> interventions = interventionRepository.findAllWithDetails();

        try (XSSFWorkbook workbook = new XSSFWorkbook();
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {

            Sheet sheet = workbook.createSheet("Interventions");

            // Style en-tête
            CellStyle headerStyle = workbook.createCellStyle();
            org.apache.poi.ss.usermodel.Font headerFont = workbook.createFont();
            headerFont.setBold(true);
            headerFont.setColor(IndexedColors.WHITE.getIndex());
            headerStyle.setFont(headerFont);
            headerStyle.setFillForegroundColor(IndexedColors.DARK_BLUE.getIndex());
            headerStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
            headerStyle.setAlignment(HorizontalAlignment.CENTER);
            headerStyle.setBorderBottom(BorderStyle.THIN);

            // Style données
            CellStyle dataStyle = workbook.createCellStyle();
            dataStyle.setBorderBottom(BorderStyle.THIN);
            dataStyle.setBorderLeft(BorderStyle.THIN);
            dataStyle.setBorderRight(BorderStyle.THIN);

            // Style données alternées
            CellStyle dataStyleAlt = workbook.createCellStyle();
            dataStyleAlt.cloneStyleFrom(dataStyle);
            dataStyleAlt.setFillForegroundColor(IndexedColors.LIGHT_BLUE.getIndex());
            dataStyleAlt.setFillPattern(FillPatternType.SOLID_FOREGROUND);

            // Titre principal
            Row titleRow = sheet.createRow(0);
            Cell titleCell = titleRow.createCell(0);
            titleCell.setCellValue("GMAO OCP - Laverie de Benguerir - Rapport des Interventions");
            CellStyle titleStyle = workbook.createCellStyle();
            org.apache.poi.ss.usermodel.Font titleFont = workbook.createFont();
            titleFont.setBold(true);
            titleFont.setFontHeightInPoints((short) 14);
            titleStyle.setFont(titleFont);
            titleCell.setCellStyle(titleStyle);
            sheet.addMergedRegion(new org.apache.poi.ss.util.CellRangeAddress(0, 0, 0, 8));

            // En-têtes de colonnes
            String[] colonnes = {"N°", "Titre", "Statut", "Priorité", "Équipement",
                    "Technicien", "Date Début", "Date Fin", "Durée (h)"};
            Row headerRow = sheet.createRow(2);
            for (int i = 0; i < colonnes.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(colonnes[i]);
                cell.setCellStyle(headerStyle);
            }

            // Données
            int rowNum = 3;
            int num = 1;
            for (Intervention intervention : interventions) {
                Row row = sheet.createRow(rowNum);
                CellStyle style = (rowNum % 2 == 0) ? dataStyle : dataStyleAlt;

                setCellValue(row, 0, String.valueOf(num++), style);
                setCellValue(row, 1, intervention.getTitre(), style);
                setCellValue(row, 2, intervention.getStatut().name(), style);
                setCellValue(row, 3, intervention.getPriorite().name(), style);
                setCellValue(row, 4, intervention.getEquipement() != null ?
                        intervention.getEquipement().getNom() + " (" +
                        intervention.getEquipement().getReference() + ")" : "", style);
                setCellValue(row, 5, intervention.getTechnicien() != null ?
                        intervention.getTechnicien().getNomComplet() : "Non assigné", style);
                setCellValue(row, 6, intervention.getDateDebut() != null ?
                        intervention.getDateDebut().format(DATE_FORMAT) : "", style);
                setCellValue(row, 7, intervention.getDateFin() != null ?
                        intervention.getDateFin().format(DATE_FORMAT) : "", style);
                setCellValue(row, 8, intervention.getDureeEstimee() != null ?
                        intervention.getDureeEstimee().toString() : "", style);

                rowNum++;
            }

            // Ajustement automatique des colonnes
            for (int i = 0; i < colonnes.length; i++) {
                sheet.autoSizeColumn(i);
            }

            workbook.write(out);
            log.info("Export Excel interventions généré : {} lignes", interventions.size());
            return out.toByteArray();

        } catch (IOException e) {
            log.error("Erreur lors de la génération du fichier Excel : {}", e.getMessage());
            throw new RuntimeException("Erreur lors de la génération du fichier Excel", e);
        }
    }

    /**
     * Génère un export PDF des interventions.
     *
     * @return Contenu du fichier PDF en bytes
     */
    @Transactional(readOnly = true)
    public byte[] exportInterventionsPdf() {
        List<Intervention> interventions = interventionRepository.findAllWithDetails();

        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4.rotate());
            try {
            PdfWriter.getInstance(document, out);
            } catch (DocumentException e) {
                throw new RuntimeException(e);
            }
            document.open();

            // Titre
            com.itextpdf.text.Font titreFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 16, COULEUR_HEADER);
            Paragraph titre = new Paragraph(
                    "GMAO OCP - Laverie de Benguerir\nRapport des Interventions", titreFont);
            titre.setAlignment(Element.ALIGN_CENTER);
            titre.setSpacingAfter(20);
            document.add(titre);

            // Date du rapport
            com.itextpdf.text.Font dateFont = FontFactory.getFont(FontFactory.HELVETICA, 10, BaseColor.GRAY);
            Paragraph dateRapport = new Paragraph(
                    "Généré le : " + java.time.LocalDateTime.now().format(DATE_FORMAT), dateFont);
            dateRapport.setAlignment(Element.ALIGN_RIGHT);
            dateRapport.setSpacingAfter(15);
            document.add(dateRapport);

            // Tableau
            PdfPTable table = new PdfPTable(8);
            table.setWidthPercentage(100);
            table.setWidths(new float[]{0.5f, 3f, 1.2f, 1f, 2f, 1.5f, 1.5f, 1.5f});

            // En-têtes
            String[] colonnes = {"N°", "Titre", "Statut", "Priorité", "Équipement",
                    "Technicien", "Date début", "Date fin"};
            for (String colonne : colonnes) {
                PdfPCell headerCell = new PdfPCell(new Phrase(colonne,
                        FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9, BaseColor.WHITE)));
                headerCell.setBackgroundColor(COULEUR_HEADER);
                headerCell.setPadding(6);
                headerCell.setHorizontalAlignment(Element.ALIGN_CENTER);
                table.addCell(headerCell);
            }

            // Données
            com.itextpdf.text.Font dataFont = FontFactory.getFont(FontFactory.HELVETICA, 8);
            int num = 1;
            boolean lignePaire = false;
            for (Intervention intervention : interventions) {
                BaseColor bgColor = lignePaire ? COULEUR_LIGNE_PAIRE : BaseColor.WHITE;

                addTableCell(table, String.valueOf(num++), dataFont, bgColor, Element.ALIGN_CENTER);
                addTableCell(table, intervention.getTitre(), dataFont, bgColor, Element.ALIGN_LEFT);
                addTableCell(table, intervention.getStatut().name(), dataFont, bgColor, Element.ALIGN_CENTER);
                addTableCell(table, intervention.getPriorite().name(), dataFont, bgColor, Element.ALIGN_CENTER);
                addTableCell(table, intervention.getEquipement() != null ?
                        intervention.getEquipement().getReference() : "", dataFont, bgColor, Element.ALIGN_CENTER);
                addTableCell(table, intervention.getTechnicien() != null ?
                        intervention.getTechnicien().getPrenom() + " " +
                        intervention.getTechnicien().getNom() : "N/A", dataFont, bgColor, Element.ALIGN_LEFT);
                addTableCell(table, intervention.getDateDebut() != null ?
                        intervention.getDateDebut().format(DATE_FORMAT) : "", dataFont, bgColor, Element.ALIGN_CENTER);
                addTableCell(table, intervention.getDateFin() != null ?
                        intervention.getDateFin().format(DATE_FORMAT) : "", dataFont, bgColor, Element.ALIGN_CENTER);

                lignePaire = !lignePaire;
            }

            document.add(table);

            // Pied de page
            com.itextpdf.text.Font piedFont = FontFactory.getFont(FontFactory.HELVETICA_OBLIQUE, 8, BaseColor.GRAY);
            Paragraph pied = new Paragraph(
                    "\nTotal : " + interventions.size() + " intervention(s) | " +
                    "GMAO OCP Laverie de Benguerir (MIG/B/L)", piedFont);
            pied.setAlignment(Element.ALIGN_CENTER);
            pied.setSpacingBefore(10);
            document.add(pied);

            document.close();
            log.info("Export PDF interventions généré : {} lignes", interventions.size());
            return out.toByteArray();

        } catch (DocumentException | java.io.IOException e) {
            log.error("Erreur lors de la génération du PDF : {}", e.getMessage());
            throw new RuntimeException("Erreur lors de la génération du PDF", e);
        }
    }

    /**
     * Génère un export Excel du stock de pièces de rechange.
     *
     * @return Contenu du fichier Excel en bytes
     */
    @Transactional(readOnly = true)
    public byte[] exportStockExcel() {
        List<PieceRechange> pieces = pieceRepository.findAll();

        try (XSSFWorkbook workbook = new XSSFWorkbook();
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {

            Sheet sheet = workbook.createSheet("Stock Pièces");

            // Style en-tête
            CellStyle headerStyle = workbook.createCellStyle();
            org.apache.poi.ss.usermodel.Font headerFont = workbook.createFont();
            headerFont.setBold(true);
            headerFont.setColor(IndexedColors.WHITE.getIndex());
            headerStyle.setFont(headerFont);
            headerStyle.setFillForegroundColor(IndexedColors.DARK_BLUE.getIndex());
            headerStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
            headerStyle.setAlignment(HorizontalAlignment.CENTER);

            // Style critique (rouge)
            CellStyle critiqueStyle = workbook.createCellStyle();
            critiqueStyle.setFillForegroundColor(IndexedColors.ROSE.getIndex());
            critiqueStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);

            // Titre
            Row titleRow = sheet.createRow(0);
            Cell titleCell = titleRow.createCell(0);
            titleCell.setCellValue("GMAO OCP - Laverie de Benguerir - Stock des Pièces de Rechange");
            CellStyle titleStyle = workbook.createCellStyle();
            org.apache.poi.ss.usermodel.Font titleFont = workbook.createFont();
            titleFont.setBold(true);
            titleFont.setFontHeightInPoints((short) 14);
            titleStyle.setFont(titleFont);
            titleCell.setCellStyle(titleStyle);
            sheet.addMergedRegion(new org.apache.poi.ss.util.CellRangeAddress(0, 0, 0, 7));

            // En-têtes
            String[] colonnes = {"Référence", "Désignation", "Catégorie", "Quantité stock",
                    "Seuil minimum", "Unité", "Prix unitaire (DH)", "Fournisseur"};
            Row headerRow = sheet.createRow(2);
            for (int i = 0; i < colonnes.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(colonnes[i]);
                cell.setCellStyle(headerStyle);
            }

            // Données
            int rowNum = 3;
            for (PieceRechange piece : pieces) {
                Row row = sheet.createRow(rowNum);

                CellStyle style = piece.isStockCritique() ? critiqueStyle : workbook.createCellStyle();

                setCellValue(row, 0, piece.getReference(), style);
                setCellValue(row, 1, piece.getDesignation(), style);
                setCellValue(row, 2, piece.getCategorie() != null ? piece.getCategorie() : "", style);
                row.createCell(3).setCellValue(piece.getQuantiteStock());
                row.createCell(4).setCellValue(piece.getSeuilMinimum());
                setCellValue(row, 5, piece.getUnite(), style);
                if (piece.getPrixUnitaire() != null) {
                    row.createCell(6).setCellValue(piece.getPrixUnitaire().doubleValue());
                } else {
                    setCellValue(row, 6, "", style);
                }
                setCellValue(row, 7, piece.getFournisseur() != null ?
                        piece.getFournisseur().getNom() : "", style);

                rowNum++;
            }

            // Onglet alertes stock critique
            Sheet sheetCritique = workbook.createSheet("Alertes Stock");
            Row critHeaderRow = sheetCritique.createRow(0);
            for (int i = 0; i < colonnes.length; i++) {
                Cell cell = critHeaderRow.createCell(i);
                cell.setCellValue(colonnes[i]);
                cell.setCellStyle(headerStyle);
            }
            int critRowNum = 1;
            for (PieceRechange piece : pieces) {
                if (piece.isStockCritique()) {
                    Row row = sheetCritique.createRow(critRowNum++);
                    CellStyle critStyle = workbook.createCellStyle();
                    critStyle.setFillForegroundColor(IndexedColors.ROSE.getIndex());
                    critStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
                    setCellValue(row, 0, piece.getReference(), critStyle);
                    setCellValue(row, 1, piece.getDesignation(), critStyle);
                    setCellValue(row, 2, piece.getCategorie() != null ? piece.getCategorie() : "", critStyle);
                    row.createCell(3).setCellValue(piece.getQuantiteStock());
                    row.createCell(4).setCellValue(piece.getSeuilMinimum());
                    setCellValue(row, 5, piece.getUnite(), critStyle);
                    if (piece.getPrixUnitaire() != null) {
                        row.createCell(6).setCellValue(piece.getPrixUnitaire().doubleValue());
                    }
                    setCellValue(row, 7, piece.getFournisseur() != null ?
                            piece.getFournisseur().getNom() : "", critStyle);
                }
            }

            // Ajustement colonnes
            for (int i = 0; i < colonnes.length; i++) {
                sheet.autoSizeColumn(i);
                sheetCritique.autoSizeColumn(i);
            }

            workbook.write(out);
            log.info("Export Excel stock généré : {} pièces", pieces.size());
            return out.toByteArray();

        } catch (IOException e) {
            log.error("Erreur lors de la génération du fichier Excel stock : {}", e.getMessage());
            throw new RuntimeException("Erreur lors de la génération du fichier Excel", e);
        }
    }

    /**
     * Génère un export PDF des statistiques rapides (KPIs).
     *
     * @return Contenu du fichier PDF en bytes
     */
    @Transactional(readOnly = true)
    public byte[] exportStatistiquesPdf() {
        KpiDto kpis = dashboardService.getKpis();

        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4);
            try {
                PdfWriter.getInstance(document, out);
            } catch (DocumentException e) {
                throw new RuntimeException(e);
            }
            document.open();

            // ----- En-tête -----
            com.itextpdf.text.Font titreFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18, COULEUR_HEADER);
            Paragraph titre = new Paragraph("GMAO OCP — Laverie de Benguerir", titreFont);
            titre.setAlignment(Element.ALIGN_CENTER);
            document.add(titre);

            com.itextpdf.text.Font sousTitreFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 13, COULEUR_HEADER);
            Paragraph sousTitre = new Paragraph("Rapport des Statistiques Rapides — KPIs", sousTitreFont);
            sousTitre.setAlignment(Element.ALIGN_CENTER);
            sousTitre.setSpacingAfter(8);
            document.add(sousTitre);

            com.itextpdf.text.Font dateFont = FontFactory.getFont(FontFactory.HELVETICA, 9, BaseColor.GRAY);
            Paragraph dateRapport = new Paragraph(
                    "Généré le : " + java.time.LocalDateTime.now().format(DATE_FORMAT) +
                    "  |  Site : MIG/B/L Benguerir", dateFont);
            dateRapport.setAlignment(Element.ALIGN_CENTER);
            dateRapport.setSpacingAfter(20);
            document.add(dateRapport);

            com.itextpdf.text.Font sectionFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 11, BaseColor.WHITE);
            com.itextpdf.text.Font labelFont = FontFactory.getFont(FontFactory.HELVETICA, 10, BaseColor.DARK_GRAY);
            com.itextpdf.text.Font valeurFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12, COULEUR_HEADER);

            // ----- Section Interventions -----
            PdfPTable tableInter = new PdfPTable(1);
            tableInter.setWidthPercentage(100);
            PdfPCell headerInter = new PdfPCell(new Phrase("Interventions", sectionFont));
            headerInter.setBackgroundColor(COULEUR_HEADER);
            headerInter.setPadding(7);
            tableInter.addCell(headerInter);
            document.add(tableInter);

            PdfPTable kpiInter = new PdfPTable(2);
            kpiInter.setWidthPercentage(100);
            kpiInter.setSpacingAfter(12);
            ajouterLigneKpi(kpiInter, "Total des interventions", String.valueOf(kpis.getTotalInterventions()), labelFont, valeurFont, false);
            ajouterLigneKpi(kpiInter, "En cours", String.valueOf(kpis.getInterventionsEnCours()), labelFont, valeurFont, true);
            ajouterLigneKpi(kpiInter, "En attente", String.valueOf(kpis.getInterventionsEnAttente()), labelFont, valeurFont, false);
            ajouterLigneKpi(kpiInter, "Terminées", String.valueOf(kpis.getInterventionsTerminees()), labelFont, valeurFont, true);
            ajouterLigneKpi(kpiInter, "Annulées", String.valueOf(kpis.getInterventionsAnnulees()), labelFont, valeurFont, false);
            ajouterLigneKpi(kpiInter, "Taux de résolution", String.format("%.1f %%", kpis.getTauxResolution()), labelFont, valeurFont, true);
            ajouterLigneKpi(kpiInter, "MTTR (Temps moyen de réparation)", String.format("%.1f h", kpis.getMttr()), labelFont, valeurFont, false);
            ajouterLigneKpi(kpiInter, "MTTF (Temps moyen entre pannes)", String.format("%.1f h", kpis.getMttf()), labelFont, valeurFont, true);
            document.add(kpiInter);

            // ----- Section Équipements -----
            PdfPTable tableEquip = new PdfPTable(1);
            tableEquip.setWidthPercentage(100);
            PdfPCell headerEquip = new PdfPCell(new Phrase("Équipements", sectionFont));
            headerEquip.setBackgroundColor(new BaseColor(0, 120, 60));
            headerEquip.setPadding(7);
            tableEquip.addCell(headerEquip);
            document.add(tableEquip);

            PdfPTable kpiEquip = new PdfPTable(2);
            kpiEquip.setWidthPercentage(100);
            kpiEquip.setSpacingAfter(12);
            ajouterLigneKpi(kpiEquip, "Total des équipements", String.valueOf(kpis.getTotalEquipements()), labelFont, valeurFont, false);
            ajouterLigneKpi(kpiEquip, "Équipements actifs", String.valueOf(kpis.getEquipementsActifs()), labelFont, valeurFont, true);
            ajouterLigneKpi(kpiEquip, "Équipements en panne", String.valueOf(kpis.getEquipementsEnPanne()), labelFont, valeurFont, false);
            ajouterLigneKpi(kpiEquip, "En maintenance", String.valueOf(kpis.getEquipementsMaintenance()), labelFont, valeurFont, true);
            ajouterLigneKpi(kpiEquip, "Disponibilité", String.format("%.1f %%", kpis.getDisponibilite()), labelFont, valeurFont, false);
            document.add(kpiEquip);

            // ----- Section Stock -----
            PdfPTable tableStock = new PdfPTable(1);
            tableStock.setWidthPercentage(100);
            PdfPCell headerStock = new PdfPCell(new Phrase("Stock des pièces de rechange", sectionFont));
            headerStock.setBackgroundColor(new BaseColor(180, 60, 0));
            headerStock.setPadding(7);
            tableStock.addCell(headerStock);
            document.add(tableStock);

            PdfPTable kpiStock = new PdfPTable(2);
            kpiStock.setWidthPercentage(100);
            kpiStock.setSpacingAfter(20);
            ajouterLigneKpi(kpiStock, "Total des références", String.valueOf(kpis.getTotalPieces()), labelFont, valeurFont, false);
            ajouterLigneKpi(kpiStock, "Pièces en stock critique", String.valueOf(kpis.getPiecesStockCritique()), labelFont, valeurFont, true);
            ajouterLigneKpi(kpiStock, "Valeur totale du stock",
                    String.format("%,.2f DH", kpis.getValeurStockTotal()), labelFont, valeurFont, false);
            document.add(kpiStock);

            // ----- Pied de page -----
            com.itextpdf.text.Font piedFont = FontFactory.getFont(FontFactory.HELVETICA_OBLIQUE, 8, BaseColor.GRAY);
            Paragraph pied = new Paragraph(
                    "GMAO OCP — Groupe OCP, Laverie de Benguerir (MIG/B/L) — Document confidentiel", piedFont);
            pied.setAlignment(Element.ALIGN_CENTER);
            document.add(pied);

            document.close();
            log.info("Export PDF statistiques généré avec succès");
            return out.toByteArray();

        } catch (DocumentException | java.io.IOException e) {
            log.error("Erreur lors de la génération du PDF statistiques : {}", e.getMessage());
            throw new RuntimeException("Erreur lors de la génération du PDF statistiques", e);
        }
    }

    // -----------------------------------------------
    // Méthodes utilitaires privées
    // -----------------------------------------------

    private void setCellValue(Row row, int col, String value, CellStyle style) {
        Cell cell = row.createCell(col);
        cell.setCellValue(value != null ? value : "");
        if (style != null) {
            cell.setCellStyle(style);
        }
    }

    private void addTableCell(PdfPTable table, String value, com.itextpdf.text.Font font,
                               BaseColor bgColor, int alignment) {
        PdfPCell cell = new PdfPCell(new Phrase(value != null ? value : "", font));
        cell.setBackgroundColor(bgColor);
        cell.setPadding(4);
        cell.setHorizontalAlignment(alignment);
        table.addCell(cell);
    }

    private void ajouterLigneKpi(PdfPTable table, String label, String valeur,
                                   com.itextpdf.text.Font labelFont, com.itextpdf.text.Font valeurFont,
                                   boolean lignePaire) {
        BaseColor bg = lignePaire ? COULEUR_LIGNE_PAIRE : BaseColor.WHITE;

        PdfPCell cellLabel = new PdfPCell(new Phrase(label, labelFont));
        cellLabel.setBackgroundColor(bg);
        cellLabel.setPadding(6);
        cellLabel.setBorderColor(BaseColor.LIGHT_GRAY);
        table.addCell(cellLabel);

        PdfPCell cellValeur = new PdfPCell(new Phrase(valeur != null ? valeur : "—", valeurFont));
        cellValeur.setBackgroundColor(bg);
        cellValeur.setPadding(6);
        cellValeur.setHorizontalAlignment(Element.ALIGN_RIGHT);
        cellValeur.setBorderColor(BaseColor.LIGHT_GRAY);
        table.addCell(cellValeur);
    }
}
