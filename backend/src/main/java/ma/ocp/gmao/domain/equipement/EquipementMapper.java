package ma.ocp.gmao.domain.equipement;

import ma.ocp.gmao.domain.equipement.dto.CreateEquipementRequest;
import ma.ocp.gmao.domain.equipement.dto.EquipementDto;
import org.mapstruct.*;

import java.util.List;

/**
 * Mapper MapStruct pour convertir entre entité Equipement et DTOs.
 */
@Mapper(componentModel = "spring")
public interface EquipementMapper {

    /**
     * Convertit une entité Equipement en EquipementDto
     */
    EquipementDto toDto(Equipement equipement);

    /**
     * Convertit une liste d'équipements en liste de DTOs
     */
    List<EquipementDto> toDtoList(List<Equipement> equipements);

    /**
     * Convertit une requête de création en entité Equipement
     */
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "qrCode", ignore = true)
    Equipement toEntity(CreateEquipementRequest request);

    /**
     * Met à jour une entité Equipement existante
     */
    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "qrCode", ignore = true)
    void updateFromRequest(CreateEquipementRequest request, @MappingTarget Equipement equipement);
}
