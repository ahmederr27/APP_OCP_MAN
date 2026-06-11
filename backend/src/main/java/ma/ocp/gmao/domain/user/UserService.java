package ma.ocp.gmao.domain.user;

import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import ma.ocp.gmao.common.PageResponse;
import ma.ocp.gmao.domain.user.dto.CreateUserRequest;
import ma.ocp.gmao.domain.user.dto.UpdateUserRequest;
import ma.ocp.gmao.domain.user.dto.UserDto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

/**
 * Service de gestion des utilisateurs.
 * Implémente UserDetailsService pour l'intégration avec Spring Security.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class UserService implements UserDetailsService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;

    /**
     * Implémentation de UserDetailsService pour Spring Security.
     * Charge un utilisateur par son email.
     */
    @Override
    @Transactional(readOnly = true)
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        return userRepository.findByEmailAndActifTrue(email)
                .orElseThrow(() -> new UsernameNotFoundException(
                        "Utilisateur non trouvé avec l'email : " + email));
    }

    /**
     * Récupère tous les utilisateurs avec pagination et filtrage.
     *
     * @param page   Numéro de page (base 0)
     * @param size   Taille de la page
     * @param search Terme de recherche optionnel
     * @return Page de UserDto
     */
    @Transactional(readOnly = true)
    public PageResponse<UserDto> getAllUtilisateurs(int page, int size, String search) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("nom", "prenom"));
        Page<User> pageResult;

        if (search != null && !search.isBlank()) {
            pageResult = userRepository.searchUtilisateurs(search, pageable);
        } else {
            pageResult = userRepository.findAll(pageable);
        }

        return PageResponse.of(pageResult.map(userMapper::toDto));
    }

    /**
     * Récupère un utilisateur par son identifiant.
     */
    @Transactional(readOnly = true)
    public UserDto getUtilisateurById(UUID id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Utilisateur non trouvé avec l'id : " + id));
        return userMapper.toDto(user);
    }

    /**
     * Crée un nouvel utilisateur.
     * Le mot de passe est encodé avant la persistance.
     *
     * @param request Données du nouvel utilisateur
     * @return DTO de l'utilisateur créé
     */
    @Transactional
    public UserDto createUtilisateur(CreateUserRequest request) {
        // Vérification de l'unicité de l'email
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Un utilisateur avec l'email '" + request.getEmail() + "' existe déjà");
        }

        User user = userMapper.toEntity(request);
        // Encodage du mot de passe avant persistance
        user.setPassword(passwordEncoder.encode(request.getPassword()));

        User saved = userRepository.save(user);
        log.info("Utilisateur créé : {} ({})", saved.getNomComplet(), saved.getEmail());

        return userMapper.toDto(saved);
    }

    /**
     * Met à jour un utilisateur existant.
     */
    @Transactional
    public UserDto updateUtilisateur(UUID id, UpdateUserRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Utilisateur non trouvé avec l'id : " + id));

        if (!user.getEmail().equals(request.getEmail()) &&
                userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("L'email '" + request.getEmail() + "' est déjà utilisé");
        }

        user.setNom(request.getNom());
        user.setPrenom(request.getPrenom());
        user.setEmail(request.getEmail());
        user.setRole(request.getRole());
        user.setTelephone(request.getTelephone());

        // Mise à jour du mot de passe uniquement si fourni
        if (request.getPassword() != null && !request.getPassword().isBlank()) {
            user.setPassword(passwordEncoder.encode(request.getPassword()));
        }

        User saved = userRepository.save(user);
        log.info("Utilisateur mis à jour : {} ({})", saved.getNomComplet(), saved.getEmail());

        return userMapper.toDto(saved);
    }

    /**
     * Active ou désactive un utilisateur.
     */
    @Transactional
    public void toggleActif(UUID id, boolean actif) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Utilisateur non trouvé avec l'id : " + id));
        user.setActif(actif);
        userRepository.save(user);
        log.info("Utilisateur {} : {}", actif ? "activé" : "désactivé", user.getEmail());
    }

    /**
     * Désactive un utilisateur (suppression logique).
     *
     * @param id Identifiant de l'utilisateur
     */
    @Transactional
    public void desactiverUtilisateur(UUID id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Utilisateur non trouvé avec l'id : " + id));
        user.setActif(false);
        userRepository.save(user);
        log.info("Utilisateur désactivé : {} ({})", user.getNomComplet(), user.getEmail());
    }

    /**
     * Récupère la liste des techniciens actifs.
     */
    @Transactional(readOnly = true)
    public List<UserDto> getTechniciens() {
        return userMapper.toDtoList(userRepository.findByRoleAndActifTrue(Role.TECHNICIEN));
    }

    /**
     * Récupère la liste des ingénieurs actifs.
     */
    @Transactional(readOnly = true)
    public List<UserDto> getIngenieurs() {
        return userMapper.toDtoList(userRepository.findByRoleAndActifTrue(Role.INGENIEUR));
    }
}
