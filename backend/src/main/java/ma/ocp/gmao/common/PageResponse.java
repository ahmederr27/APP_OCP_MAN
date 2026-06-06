package ma.ocp.gmao.common;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.domain.Page;

import java.util.List;

/**
 * Réponse paginée pour tous les endpoints de liste.
 * Encapsule les données de pagination avec les éléments de la page courante.
 *
 * @param <T> Type des éléments dans la page
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PageResponse<T> {

    /** Liste des éléments de la page courante */
    private List<T> content;

    /** Numéro de la page courante (base 0) */
    private int pageNumber;

    /** Taille de la page */
    private int pageSize;

    /** Nombre total d'éléments */
    private long totalElements;

    /** Nombre total de pages */
    private int totalPages;

    /** Indique si c'est la première page */
    private boolean first;

    /** Indique si c'est la dernière page */
    private boolean last;

    /**
     * Crée une PageResponse à partir d'un objet Page Spring
     *
     * @param page Objet Page retourné par Spring Data JPA
     * @param <T>  Type des éléments
     * @return Instance de PageResponse
     */
    public static <T> PageResponse<T> of(Page<T> page) {
        return PageResponse.<T>builder()
                .content(page.getContent())
                .pageNumber(page.getNumber())
                .pageSize(page.getSize())
                .totalElements(page.getTotalElements())
                .totalPages(page.getTotalPages())
                .first(page.isFirst())
                .last(page.isLast())
                .build();
    }
}
