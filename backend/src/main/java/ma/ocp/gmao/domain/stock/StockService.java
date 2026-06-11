package ma.ocp.gmao.domain.stock;

import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import ma.ocp.gmao.common.PageResponse;
import ma.ocp.gmao.domain.fournisseur.Fournisseur;
import ma.ocp.gmao.domain.fournisseur.FournisseurRepository;
import ma.ocp.gmao.domain.intervention.Intervention;
import ma.ocp.gmao.domain.intervention.InterventionRepository;
import ma.ocp.gmao.domain.notification.NotificationService;
import ma.ocp.gmao.domain.stock.dto.AlerteStockDto;
import ma.ocp.gmao.domain.stock.dto.MouvementDto;
import ma.ocp.gmao.domain.stock.dto.MouvementRequest;
import ma.ocp.gmao.domain.stock.dto.PieceDto;
import ma.ocp.gmao.domain.user.User;
import ma.ocp.gmao.domain.user.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * Service de gestion du stock de pièces de rechange.
 * Gère le CRUD des pièces, les mouvements de stock et les alertes de stock critique.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class StockService {

    private final PieceRepository pieceRepository;
    private final MouvementRepository mouvementRepository;
    private final PieceMapper pieceMapper;
    private final UserRepository userRepository;
    private final InterventionRepository interventionRepository;
    private final FournisseurRepository fournisseurRepository;
    private final NotificationService notificationService;

    /**
     * Récupère toutes les pièces avec pagination et filtrage.
     */
    @Transactional(readOnly = true)
    public PageResponse<PieceDto> getAllPieces(int page, int size, String categorie, String search) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("reference"));
        Page<PieceRechange> pageResult;

        if (search != null && !search.isBlank()) {
            pageResult = pieceRepository.searchPieces(search, pageable);
        } else if (categorie != null && !categorie.isBlank()) {
            pageResult = pieceRepository.findByCategorie(categorie, pageable);
        } else {
            pageResult = pieceRepository.findAll(pageable);
        }

        return PageResponse.of(pageResult.map(pieceMapper::toDto));
    }

    /**
     * Récupère une pièce par son identifiant.
     */
    @Transactional(readOnly = true)
    public PieceDto getPieceById(UUID id) {
        PieceRechange piece = pieceRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Pièce non trouvée avec l'id : " + id));
        return pieceMapper.toDto(piece);
    }

    /**
     * Crée une nouvelle pièce de rechange.
     */
    @Transactional
    public PieceDto createPiece(PieceDto request) {
        if (pieceRepository.existsByReference(request.getReference())) {
            throw new IllegalArgumentException(
                    "Une pièce avec la référence '" + request.getReference() + "' existe déjà");
        }

        PieceRechange piece = pieceMapper.toEntity(request);

        // Association du fournisseur si fourni
        if (request.getFournisseurId() != null) {
            Fournisseur fournisseur = fournisseurRepository.findById(request.getFournisseurId())
                    .orElseThrow(() -> new EntityNotFoundException(
                            "Fournisseur non trouvé : " + request.getFournisseurId()));
            piece.setFournisseur(fournisseur);
        }

        PieceRechange saved = pieceRepository.save(piece);
        log.info("Pièce créée : {} ({})", saved.getDesignation(), saved.getReference());

        return pieceMapper.toDto(saved);
    }

    /**
     * Met à jour une pièce existante.
     */
    @Transactional
    public PieceDto updatePiece(UUID id, PieceDto request) {
        PieceRechange piece = pieceRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Pièce non trouvée avec l'id : " + id));

        if (!piece.getReference().equals(request.getReference()) &&
                pieceRepository.existsByReference(request.getReference())) {
            throw new IllegalArgumentException(
                    "La référence '" + request.getReference() + "' est déjà utilisée");
        }

        pieceMapper.updateFromDto(request, piece);

        if (request.getFournisseurId() != null) {
            Fournisseur fournisseur = fournisseurRepository.findById(request.getFournisseurId())
                    .orElseThrow(() -> new EntityNotFoundException(
                            "Fournisseur non trouvé : " + request.getFournisseurId()));
            piece.setFournisseur(fournisseur);
        }

        PieceRechange saved = pieceRepository.save(piece);
        return pieceMapper.toDto(saved);
    }

    /**
     * Supprime une pièce de rechange ainsi que son historique de mouvements.
     */
    @Transactional
    public void deletePiece(UUID id) {
        if (!pieceRepository.existsById(id)) {
            throw new EntityNotFoundException("Pièce non trouvée avec l'id : " + id);
        }
        // Supprime d'abord les mouvements liés pour éviter la violation de contrainte FK
        mouvementRepository.deleteByPieceId(id);
        pieceRepository.deleteById(id);
        log.info("Pièce supprimée : {}", id);
    }

    /**
     * Effectue une entrée en stock.
     * Incrémente la quantité et enregistre le mouvement.
     */
    @Transactional
    public PieceDto entreeStock(MouvementRequest request, String userEmail) {
        PieceRechange piece = pieceRepository.findById(request.getPieceId())
                .orElseThrow(() -> new EntityNotFoundException(
                        "Pièce non trouvée : " + request.getPieceId()));

        User user = userRepository.findByEmailAndActifTrue(userEmail)
                .orElseThrow(() -> new EntityNotFoundException("Utilisateur non trouvé : " + userEmail));

        // Mise à jour du stock
        piece.setQuantiteStock(piece.getQuantiteStock() + request.getQuantite());
        pieceRepository.save(piece);

        // Enregistrement du mouvement
        MouvementStock mouvement = MouvementStock.builder()
                .piece(piece)
                .typeMouvement(TypeMouvement.ENTREE)
                .quantite(request.getQuantite())
                .motif(request.getMotif())
                .user(user)
                .dateMouvement(request.getDateMouvement() != null ?
                        request.getDateMouvement() : LocalDateTime.now())
                .build();

        mouvementRepository.save(mouvement);
        log.info("Entrée stock : {} x {} ({})", request.getQuantite(),
                piece.getDesignation(), piece.getReference());

        return pieceMapper.toDto(piece);
    }

    /**
     * Effectue une sortie de stock.
     * Décrémente la quantité, vérifie la disponibilité et gère les alertes critiques.
     */
    @Transactional
    public PieceDto sortieStock(MouvementRequest request, String userEmail) {
        PieceRechange piece = pieceRepository.findById(request.getPieceId())
                .orElseThrow(() -> new EntityNotFoundException(
                        "Pièce non trouvée : " + request.getPieceId()));

        // Vérification de la disponibilité
        if (piece.getQuantiteStock() < request.getQuantite()) {
            throw new IllegalStateException(
                    "Stock insuffisant pour la pièce " + piece.getReference() +
                    ". Disponible : " + piece.getQuantiteStock() +
                    ", Demandé : " + request.getQuantite());
        }

        User user = userRepository.findByEmailAndActifTrue(userEmail)
                .orElseThrow(() -> new EntityNotFoundException("Utilisateur non trouvé : " + userEmail));

        // Mise à jour du stock
        piece.setQuantiteStock(piece.getQuantiteStock() - request.getQuantite());
        pieceRepository.save(piece);

        // Création du mouvement
        MouvementStock.MouvementStockBuilder mouvementBuilder = MouvementStock.builder()
                .piece(piece)
                .typeMouvement(TypeMouvement.SORTIE)
                .quantite(request.getQuantite())
                .motif(request.getMotif())
                .user(user)
                .dateMouvement(request.getDateMouvement() != null ?
                        request.getDateMouvement() : LocalDateTime.now());

        // Association à une intervention si fournie
        if (request.getInterventionId() != null) {
            Intervention intervention = interventionRepository.findById(request.getInterventionId())
                    .orElseThrow(() -> new EntityNotFoundException(
                            "Intervention non trouvée : " + request.getInterventionId()));
            mouvementBuilder.intervention(intervention);
        }

        mouvementRepository.save(mouvementBuilder.build());

        // Alerte si le stock devient critique après la sortie
        if (piece.isStockCritique()) {
            notificationService.creerAlerteStockCritique(piece);
        }

        log.info("Sortie stock : {} x {} ({})", request.getQuantite(),
                piece.getDesignation(), piece.getReference());

        return pieceMapper.toDto(piece);
    }

    /**
     * Récupère les pièces en stock critique.
     */
    @Transactional(readOnly = true)
    public List<PieceDto> getStockCritique() {
        return pieceMapper.toDtoList(pieceRepository.findStockCritique());
    }

    /**
     * Récupère l'historique des mouvements de stock.
     */
    @Transactional(readOnly = true)
    public PageResponse<MouvementDto> getHistoriqueStock(int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<MouvementStock> pageResult = mouvementRepository.findAllByOrderByDateMouvementDesc(pageable);
        return PageResponse.of(pageResult.map(this::toMouvementDto));
    }

    /** Convertit un MouvementStock en DTO. */
    private MouvementDto toMouvementDto(MouvementStock m) {
        return MouvementDto.builder()
                .id(m.getId())
                .pieceId(m.getPiece().getId())
                .pieceReference(m.getPiece().getReference())
                .pieceDesignation(m.getPiece().getDesignation())
                .typeMouvement(m.getTypeMouvement())
                .quantite(m.getQuantite())
                .motif(m.getMotif())
                .interventionId(m.getIntervention() != null ? m.getIntervention().getId() : null)
                .interventionTitre(m.getIntervention() != null ? m.getIntervention().getTitre() : null)
                .userId(m.getUser().getId())
                .userNomComplet(m.getUser().getPrenom() + " " + m.getUser().getNom())
                .dateMouvement(m.getDateMouvement())
                .build();
    }

    /**
     * Récupère les alertes de stock critique.
     * Retourne toutes les pièces dont la quantité en stock est inférieure ou égale au seuil minimum.
     */
    @Transactional(readOnly = true)
    public List<AlerteStockDto> getAlertesStock() {
        return pieceRepository.findStockCritique().stream()
                .map(piece -> new AlerteStockDto(
                        piece.getId().toString(),
                        piece.getReference(),
                        piece.getDesignation(),
                        piece.getQuantiteStock(),
                        piece.getSeuilMinimum(),
                        piece.getSeuilMinimum() - piece.getQuantiteStock()
                ))
                .toList();
    }

    /**
     * Récupère toutes les catégories de pièces.
     */
    @Transactional(readOnly = true)
    public List<String> getAllCategories() {
        return pieceRepository.findAllCategories();
    }
}
