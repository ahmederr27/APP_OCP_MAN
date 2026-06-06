package ma.ocp.gmao.domain.user;

import ma.ocp.gmao.domain.user.dto.CreateUserRequest;
import ma.ocp.gmao.domain.user.dto.UserDto;
import org.mapstruct.*;

import java.util.List;

/**
 * Mapper MapStruct pour convertir entre entité User et DTOs.
 */
@Mapper(componentModel = "spring")
public interface UserMapper {

    /**
     * Convertit une entité User en UserDto.
     * Le nomComplet est calculé depuis prenom + nom.
     */
    @Mapping(target = "nomComplet", expression = "java(user.getPrenom() + \" \" + user.getNom())")
    UserDto toDto(User user);

    /**
     * Convertit une liste d'entités User en liste de UserDto
     */
    List<UserDto> toDtoList(List<User> users);

    /**
     * Convertit une requête de création en entité User.
     * Le mot de passe doit être encodé séparément avant persistance.
     */
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "actif", constant = "true")
    User toEntity(CreateUserRequest request);

    /**
     * Met à jour une entité User existante depuis une requête de mise à jour.
     */
    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "password", ignore = true)
    void updateFromRequest(CreateUserRequest request, @MappingTarget User user);
}
