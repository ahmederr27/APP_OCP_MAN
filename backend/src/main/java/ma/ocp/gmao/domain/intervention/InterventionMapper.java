package ma.ocp.gmao.domain.intervention;

import ma.ocp.gmao.domain.equipement.EquipementMapper;
import ma.ocp.gmao.domain.intervention.dto.CreateInterventionRequest;
import ma.ocp.gmao.domain.intervention.dto.InterventionDto;
import ma.ocp.gmao.domain.user.UserMapper;
import org.mapstruct.*;

import java.util.List;

/**
 * Mapper MapStruct pour convertir entre entité Intervention et DTOs.
 */
@Mapper(componentModel = "spring", uses = {EquipementMapper.class, UserMapper.class})
public interface InterventionMapper {

    /**
     * Convertit une entité Intervention en InterventionDto.
     * Les relations sont mappées via leurs mappers respectifs.
     */
    InterventionDto toDto(Intervention intervention);

    /**
     * Convertit une liste d'interventions en liste de DTOs
     */
    List<InterventionDto> toDtoList(List<Intervention> interventions);

    /**
     * Convertit une requête de création en entité Intervention.
     * Les associations (equipement, technicien, ingenieur) sont gérées dans le service.
     */
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "equipement", ignore = true)
    @Mapping(target = "technicien", ignore = true)
    @Mapping(target = "ingenieur", ignore = true)
    Intervention toEntity(CreateInterventionRequest request);

    /**
     * Met à jour une entité Intervention existante
     */
    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "equipement", ignore = true)
    @Mapping(target = "technicien", ignore = true)
    @Mapping(target = "ingenieur", ignore = true)
    void updateFromRequest(CreateInterventionRequest request, @MappingTarget Intervention intervention);
}
