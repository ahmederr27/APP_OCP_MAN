package ma.ocp.gmao.domain.stock;

import ma.ocp.gmao.domain.fournisseur.FournisseurMapper;
import ma.ocp.gmao.domain.stock.dto.PieceDto;
import org.mapstruct.*;

import java.util.List;

/**
 * Mapper MapStruct pour convertir entre entité PieceRechange et PieceDto.
 */
@Mapper(componentModel = "spring", uses = {FournisseurMapper.class})
public interface PieceMapper {

    /**
     * Convertit une entité PieceRechange en PieceDto.
     * Le stockCritique est calculé depuis l'entité.
     */
    @Mapping(target = "stockCritique", expression = "java(piece.isStockCritique())")
    @Mapping(target = "fournisseurId", source = "fournisseur.id")
    PieceDto toDto(PieceRechange piece);

    /**
     * Convertit une liste de pièces en liste de DTOs
     */
    List<PieceDto> toDtoList(List<PieceRechange> pieces);

    /**
     * Convertit un PieceDto en entité PieceRechange (pour création)
     */
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "fournisseur", ignore = true)
    PieceRechange toEntity(PieceDto pieceDto);

    /**
     * Met à jour une entité PieceRechange existante
     */
    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "fournisseur", ignore = true)
    void updateFromDto(PieceDto pieceDto, @MappingTarget PieceRechange piece);
}
