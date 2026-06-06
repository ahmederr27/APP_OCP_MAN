package ma.ocp.gmao.domain.fournisseur;

import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import ma.ocp.gmao.common.PageResponse;
import ma.ocp.gmao.domain.fournisseur.dto.FournisseurDto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

/**
 * Service de gestion des fournisseurs de pièces de rechange.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class FournisseurService {

    private final FournisseurRepository fournisseurRepository;
    private final FournisseurMapper fournisseurMapper;

    /**
     * Récupère tous les fournisseurs avec pagination.
     */
    @Transactional(readOnly = true)
    public PageResponse<FournisseurDto> getAllFournisseurs(int page, int size, String search) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("nom"));
        Page<Fournisseur> pageResult;

        if (search != null && !search.isBlank()) {
            pageResult = fournisseurRepository.searchFournisseurs(search, pageable);
        } else {
            pageResult = fournisseurRepository.findAll(pageable);
        }

        return PageResponse.of(pageResult.map(fournisseurMapper::toDto));
    }

    /**
     * Récupère un fournisseur par son identifiant.
     */
    @Transactional(readOnly = true)
    public FournisseurDto getFournisseurById(UUID id) {
        Fournisseur fournisseur = fournisseurRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Fournisseur non trouvé avec l'id : " + id));
        return fournisseurMapper.toDto(fournisseur);
    }

    /**
     * Crée un nouveau fournisseur.
     */
    @Transactional
    public FournisseurDto createFournisseur(FournisseurDto request) {
        Fournisseur fournisseur = fournisseurMapper.toEntity(request);
        Fournisseur saved = fournisseurRepository.save(fournisseur);
        log.info("Fournisseur créé : {}", saved.getNom());
        return fournisseurMapper.toDto(saved);
    }

    /**
     * Met à jour un fournisseur existant.
     */
    @Transactional
    public FournisseurDto updateFournisseur(UUID id, FournisseurDto request) {
        Fournisseur fournisseur = fournisseurRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Fournisseur non trouvé avec l'id : " + id));

        fournisseurMapper.updateFromDto(request, fournisseur);
        Fournisseur saved = fournisseurRepository.save(fournisseur);
        log.info("Fournisseur mis à jour : {}", saved.getNom());
        return fournisseurMapper.toDto(saved);
    }

    /**
     * Supprime un fournisseur.
     */
    @Transactional
    public void deleteFournisseur(UUID id) {
        if (!fournisseurRepository.existsById(id)) {
            throw new EntityNotFoundException("Fournisseur non trouvé avec l'id : " + id);
        }
        fournisseurRepository.deleteById(id);
        log.info("Fournisseur supprimé : {}", id);
    }
}
