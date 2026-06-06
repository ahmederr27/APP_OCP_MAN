package ma.ocp.gmao.domain.stock.dto;

import jakarta.validation.constraints.*;
import lombok.Data;
import ma.ocp.gmao.domain.fournisseur.dto.FournisseurDto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * DTO pour les pièces de rechange.
 * Utilisé à la fois pour la lecture et la création/mise à jour.
 */
@Data
public class PieceDto {

    /** Identifiant unique */
    private UUID id;

    /** Référence unique de la pièce */
    @NotBlank(message = "La référence est obligatoire")
    @Size(max = 100, message = "La référence ne peut pas dépasser 100 caractères")
    private String reference;

    /** Désignation complète */
    @NotBlank(message = "La désignation est obligatoire")
    @Size(max = 300, message = "La désignation ne peut pas dépasser 300 caractères")
    private String designation;

    /** Catégorie de la pièce */
    private String categorie;

    /** Quantité en stock */
    @Min(value = 0, message = "La quantité ne peut pas être négative")
    private int quantiteStock;

    /** Seuil minimum de stock */
    @Min(value = 0, message = "Le seuil minimum ne peut pas être négatif")
    private int seuilMinimum;

    /** Unité de mesure */
    private String unite;

    /** Prix unitaire en DH */
    @DecimalMin(value = "0.0", message = "Le prix ne peut pas être négatif")
    private BigDecimal prixUnitaire;

    /** Fournisseur habituel */
    private FournisseurDto fournisseur;

    /** Identifiant du fournisseur (pour création/mise à jour) */
    private UUID fournisseurId;

    /** URL de l'image */
    private String image;

    /** Indique si le stock est critique */
    private boolean stockCritique;

    /** Date de création */
    private LocalDateTime createdAt;

    /** Date de mise à jour */
    private LocalDateTime updatedAt;
}
