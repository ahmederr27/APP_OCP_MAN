package ma.ocp.gmao.domain.intervention;

import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import ma.ocp.gmao.common.PageResponse;
import ma.ocp.gmao.domain.equipement.Equipement;
import ma.ocp.gmao.domain.equipement.EquipementRepository;
import ma.ocp.gmao.domain.equipement.StatutEquipement;
import ma.ocp.gmao.domain.intervention.dto.CreateInterventionRequest;
import ma.ocp.gmao.domain.intervention.dto.InterventionDto;
import ma.ocp.gmao.domain.user.User;
import ma.ocp.gmao.domain.user.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.List;
import java.util.UUID;

/**
 * Service de gestion des interventions de maintenance.
 * Gère le CRUD, les changements de statut et le calendrier des interventions.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class InterventionService {

    private final InterventionRepository interventionRepository;
    private final InterventionMapper interventionMapper;
    private final EquipementRepository equipementRepository;
    private final UserRepository userRepository;

    /**
     * Récupère toutes les interventions avec pagination et filtrage.
     */
    @Transactional(readOnly = true)
    public PageResponse<InterventionDto> getAllInterventions(int page, int size,
            StatutIntervention statut, PrioriteIntervention priorite, String search,
            UUID technicienId) {
        Pageable pageable = PageRequest.of(page, size,
                Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<Intervention> pageResult;

        // Filtre par technicien prioritaire
        if (technicienId != null) {
            pageResult = interventionRepository.findByTechnicienId(technicienId, pageable);
        } else if (search != null && !search.isBlank()) {
            pageResult = interventionRepository.searchInterventions(search, pageable);
        } else if (statut != null && priorite != null) {
            pageResult = interventionRepository.findByStatutAndPriorite(statut, priorite, pageable);
        } else if (statut != null) {
            pageResult = interventionRepository.findByStatut(statut, pageable);
        } else if (priorite != null) {
            pageResult = interventionRepository.findByPriorite(priorite, pageable);
        } else {
            pageResult = interventionRepository.findAll(pageable);
        }

        return PageResponse.of(pageResult.map(interventionMapper::toDto));
    }

    /**
     * Récupère les interventions d'un technicien spécifique.
     */
    @Transactional(readOnly = true)
    public PageResponse<InterventionDto> getInterventionsByTechnicien(
            UUID technicienId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size,
                Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<Intervention> pageResult = interventionRepository.findByTechnicienId(
                technicienId, pageable);
        return PageResponse.of(pageResult.map(interventionMapper::toDto));
    }

    /**
     * Récupère une intervention par son identifiant.
     */
    @Transactional(readOnly = true)
    public InterventionDto getInterventionById(UUID id) {
        Intervention intervention = interventionRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Intervention non trouvée avec l'id : " + id));
        return interventionMapper.toDto(intervention);
    }

    /**
     * Crée une nouvelle intervention de maintenance.
     */
    @Transactional
    public InterventionDto createIntervention(CreateInterventionRequest request) {
        Equipement equipement = equipementRepository.findById(request.getEquipementId())
                .orElseThrow(() -> new EntityNotFoundException(
                        "Équipement non trouvé avec l'id : " + request.getEquipementId()));

        Intervention intervention = interventionMapper.toEntity(request);
        intervention.setEquipement(equipement);
        intervention.setStatut(request.getStatut() != null ?
                request.getStatut() : StatutIntervention.EN_ATTENTE);
        intervention.setPriorite(request.getPriorite() != null ?
                request.getPriorite() : PrioriteIntervention.MOYENNE);

        // Assignation du technicien si fourni
        if (request.getTechnicienId() != null) {
            User technicien = userRepository.findById(request.getTechnicienId())
                    .orElseThrow(() -> new EntityNotFoundException(
                            "Technicien non trouvé : " + request.getTechnicienId()));
            intervention.setTechnicien(technicien);
        }

        // Assignation de l'ingénieur si fourni
        if (request.getIngenieurId() != null) {
            User ingenieur = userRepository.findById(request.getIngenieurId())
                    .orElseThrow(() -> new EntityNotFoundException(
                            "Ingénieur non trouvé : " + request.getIngenieurId()));
            intervention.setIngenieur(ingenieur);
        }

        Intervention saved = interventionRepository.save(intervention);
        log.info("Intervention créée : {} pour équipement {}", saved.getTitre(),
                equipement.getReference());

        return interventionMapper.toDto(saved);
    }

    /**
     * Met à jour une intervention existante.
     */
    @Transactional
    public InterventionDto updateIntervention(UUID id, CreateInterventionRequest request) {
        Intervention intervention = interventionRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Intervention non trouvée avec l'id : " + id));

        interventionMapper.updateFromRequest(request, intervention);

        // Mise à jour de l'équipement
        if (request.getEquipementId() != null) {
            Equipement equipement = equipementRepository.findById(request.getEquipementId())
                    .orElseThrow(() -> new EntityNotFoundException(
                            "Équipement non trouvé : " + request.getEquipementId()));
            intervention.setEquipement(equipement);
        }

        // Mise à jour du technicien
        if (request.getTechnicienId() != null) {
            User technicien = userRepository.findById(request.getTechnicienId())
                    .orElseThrow(() -> new EntityNotFoundException(
                            "Technicien non trouvé : " + request.getTechnicienId()));
            intervention.setTechnicien(technicien);
        }

        // Mise à jour de l'ingénieur
        if (request.getIngenieurId() != null) {
            User ingenieur = userRepository.findById(request.getIngenieurId())
                    .orElseThrow(() -> new EntityNotFoundException(
                            "Ingénieur non trouvé : " + request.getIngenieurId()));
            intervention.setIngenieur(ingenieur);
        }

        Intervention saved = interventionRepository.save(intervention);
        log.info("Intervention mise à jour : {}", saved.getId());

        return interventionMapper.toDto(saved);
    }

    /**
     * Change le statut d'une intervention.
     * Met à jour automatiquement les dates de début/fin et le statut de l'équipement.
     */
    @Transactional
    public InterventionDto changerStatut(UUID id, StatutIntervention nouveauStatut) {
        Intervention intervention = interventionRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Intervention non trouvée avec l'id : " + id));

        StatutIntervention ancienStatut = intervention.getStatut();
        intervention.setStatut(nouveauStatut);

        // Gestion automatique des dates et statut équipement
        switch (nouveauStatut) {
            case EN_COURS -> {
                if (intervention.getDateDebut() == null) {
                    intervention.setDateDebut(LocalDateTime.now());
                }
                // Marquer l'équipement en maintenance
                intervention.getEquipement().setStatut(StatutEquipement.MAINTENANCE);
                equipementRepository.save(intervention.getEquipement());
            }
            case TERMINE -> {
                if (intervention.getDateFin() == null) {
                    intervention.setDateFin(LocalDateTime.now());
                }
                // Remettre l'équipement en service
                intervention.getEquipement().setStatut(StatutEquipement.ACTIF);
                equipementRepository.save(intervention.getEquipement());
            }
            case ANNULE -> {
                // Remettre l'équipement en service si il était en maintenance pour cette intervention
                if (ancienStatut == StatutIntervention.EN_COURS) {
                    intervention.getEquipement().setStatut(StatutEquipement.ACTIF);
                    equipementRepository.save(intervention.getEquipement());
                }
            }
            default -> { /* EN_ATTENTE - pas d'action spéciale */ }
        }

        Intervention saved = interventionRepository.save(intervention);
        log.info("Statut intervention {} changé : {} -> {}", id, ancienStatut, nouveauStatut);

        return interventionMapper.toDto(saved);
    }

    /**
     * Supprime une intervention.
     */
    @Transactional
    public void deleteIntervention(UUID id) {
        if (!interventionRepository.existsById(id)) {
            throw new EntityNotFoundException("Intervention non trouvée avec l'id : " + id);
        }
        interventionRepository.deleteById(id);
        log.info("Intervention supprimée : {}", id);
    }

    /**
     * Récupère les interventions pour le calendrier d'un mois donné.
     */
    @Transactional(readOnly = true)
    public List<InterventionDto> getInterventionsCalendrier(int mois, int annee) {
        YearMonth yearMonth = YearMonth.of(annee, mois);
        LocalDateTime debut = yearMonth.atDay(1).atStartOfDay();
        LocalDateTime fin = yearMonth.atEndOfMonth().atTime(23, 59, 59);

        List<Intervention> interventions = interventionRepository.findForCalendrier(debut, fin);
        return interventionMapper.toDtoList(interventions);
    }
}
