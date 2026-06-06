package ma.ocp.gmao.domain.stock.dto;

/**
 * DTO représentant une alerte de stock critique pour une pièce de rechange.
 * Retourné lorsque la quantité en stock est inférieure ou égale au seuil minimum.
 */
public record AlerteStockDto(
        String pieceId,
        String reference,
        String designation,
        int quantiteStock,
        int seuilMinimum,
        int manquant
) {}
