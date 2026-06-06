package ma.ocp.gmao.domain.fournisseur;

import ma.ocp.gmao.domain.fournisseur.dto.FournisseurDto;
import org.mapstruct.*;

import java.util.List;

/**
 * Mapper MapStruct pour convertir entre entité Fournisseur et FournisseurDto.
 */
@Mapper(componentModel = "spring")
public interface FournisseurMapper {

    /** Convertit une entité Fournisseur en FournisseurDto */
    FournisseurDto toDto(Fournisseur fournisseur);

    /** Convertit une liste de fournisseurs en liste de DTOs */
    List<FournisseurDto> toDtoList(List<Fournisseur> fournisseurs);

    /** Convertit un FournisseurDto en entité Fournisseur */
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    Fournisseur toEntity(FournisseurDto fournisseurDto);

    /** Met à jour une entité existante */
    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    void updateFromDto(FournisseurDto fournisseurDto, @MappingTarget Fournisseur fournisseur);
}
