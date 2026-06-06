package ma.ocp.gmao.domain.equipement;

import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import ma.ocp.gmao.common.PageResponse;
import ma.ocp.gmao.domain.equipement.dto.CreateEquipementRequest;
import ma.ocp.gmao.domain.equipement.dto.EquipementDto;
import ma.ocp.gmao.domain.intervention.InterventionRepository;
import ma.ocp.gmao.domain.intervention.dto.InterventionDto;
import ma.ocp.gmao.domain.intervention.InterventionMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

/**
 * Service de gestion des équipements industriels.
 * Gère le CRUD, la génération de QR codes et l'historique des pannes.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class EquipementService {

    private final EquipementRepository equipementRepository;
    private final EquipementMapper equipementMapper;
    private final InterventionRepository interventionRepository;
    private final InterventionMapper interventionMapper;

    /**
     * Récupère tous les équipements avec pagination et filtrage.
     *
     * @param page      Numéro de page
     * @param size      Taille de la page
     * @param statut    Filtre optionnel par statut
     * @param categorie Filtre optionnel par catégorie
     * @param search    Terme de recherche optionnel
     * @return Page de EquipementDto
     */
    @Transactional(readOnly = true)
    public PageResponse<EquipementDto> getAllEquipements(int page, int size,
            StatutEquipement statut, String categorie, String search) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("reference"));
        Page<Equipement> pageResult;

        if (search != null && !search.isBlank()) {
            pageResult = equipementRepository.searchEquipements(search, pageable);
        } else if (statut != null && categorie != null) {
            pageResult = equipementRepository.findByStatutAndCategorie(statut, categorie, pageable);
        } else if (statut != null) {
            pageResult = equipementRepository.findByStatut(statut, pageable);
        } else if (categorie != null) {
            pageResult = equipementRepository.findByCategorie(categorie, pageable);
        } else {
            pageResult = equipementRepository.findAll(pageable);
        }

        return PageResponse.of(pageResult.map(equipementMapper::toDto));
    }

    /**
     * Récupère un équipement par son identifiant.
     */
    @Transactional(readOnly = true)
    public EquipementDto getEquipementById(UUID id) {
        Equipement equipement = equipementRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Équipement non trouvé avec l'id : " + id));
        return equipementMapper.toDto(equipement);
    }

    /**
     * Récupère un équipement par son QR code (référence).
     * Utilisé pour la fonctionnalité de scan terrain.
     */
    @Transactional(readOnly = true)
    public EquipementDto getEquipementByQrCode(String reference) {
        Equipement equipement = equipementRepository.findByReference(reference)
                .orElseThrow(() -> new EntityNotFoundException("Équipement non trouvé avec la référence : " + reference));
        return equipementMapper.toDto(equipement);
    }

    /**
     * Crée un nouvel équipement et génère son QR code.
     */
    @Transactional
    public EquipementDto createEquipement(CreateEquipementRequest request) {
        if (equipementRepository.existsByReference(request.getReference())) {
            throw new IllegalArgumentException(
                    "Un équipement avec la référence '" + request.getReference() + "' existe déjà");
        }

        Equipement equipement = equipementMapper.toEntity(request);
        if (equipement.getStatut() == null) {
            equipement.setStatut(StatutEquipement.ACTIF);
        }
        // Génération du contenu du QR code (référence unique)
        equipement.setQrCode("OCP-GMAO-" + request.getReference());

        Equipement saved = equipementRepository.save(equipement);
        log.info("Équipement créé : {} ({})", saved.getNom(), saved.getReference());

        return equipementMapper.toDto(saved);
    }

    /**
     * Met à jour un équipement existant.
     */
    @Transactional
    public EquipementDto updateEquipement(UUID id, CreateEquipementRequest request) {
        Equipement equipement = equipementRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Équipement non trouvé avec l'id : " + id));

        // Vérification de l'unicité de la référence si modifiée
        if (!equipement.getReference().equals(request.getReference()) &&
                equipementRepository.existsByReference(request.getReference())) {
            throw new IllegalArgumentException(
                    "La référence '" + request.getReference() + "' est déjà utilisée");
        }

        equipementMapper.updateFromRequest(request, equipement);

        Equipement saved = equipementRepository.save(equipement);
        log.info("Équipement mis à jour : {} ({})", saved.getNom(), saved.getReference());

        return equipementMapper.toDto(saved);
    }

    /**
     * Supprime un équipement.
     */
    @Transactional
    public void deleteEquipement(UUID id) {
        if (!equipementRepository.existsById(id)) {
            throw new EntityNotFoundException("Équipement non trouvé avec l'id : " + id);
        }
        equipementRepository.deleteById(id);
        log.info("Équipement supprimé : {}", id);
    }

    /**
     * Met à jour le statut d'un équipement.
     */
    @Transactional
    public EquipementDto updateStatut(UUID id, StatutEquipement statut) {
        Equipement equipement = equipementRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Équipement non trouvé avec l'id : " + id));
        equipement.setStatut(statut);
        Equipement saved = equipementRepository.save(equipement);
        log.info("Statut de l'équipement {} mis à jour : {}", saved.getReference(), statut);
        return equipementMapper.toDto(saved);
    }

    /**
     * Récupère l'historique des interventions d'un équipement.
     */
    @Transactional(readOnly = true)
    public List<InterventionDto> getHistoriqueEquipement(UUID id) {
        if (!equipementRepository.existsById(id)) {
            throw new EntityNotFoundException("Équipement non trouvé avec l'id : " + id);
        }
        return interventionMapper.toDtoList(
                interventionRepository.findByEquipementIdOrderByCreatedAtDesc(id));
    }

    /**
     * Récupère toutes les catégories d'équipements distinctes.
     */
    @Transactional(readOnly = true)
    public List<String> getAllCategories() {
        return equipementRepository.findAllCategories();
    }
}
