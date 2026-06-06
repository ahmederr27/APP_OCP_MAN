package ma.ocp.gmao.auth;

import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import ma.ocp.gmao.auth.dto.LoginRequest;
import ma.ocp.gmao.auth.dto.LoginResponse;
import ma.ocp.gmao.auth.dto.LoginResponse.UserInfo;
import ma.ocp.gmao.auth.dto.RefreshRequest;
import ma.ocp.gmao.domain.user.User;
import ma.ocp.gmao.domain.user.UserRepository;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Service d'authentification gérant la connexion, déconnexion et renouvellement des tokens JWT.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final UserRepository userRepository;
    private final UserDetailsService userDetailsService;

    /**
     * Authentifie un utilisateur et retourne les tokens JWT avec l'objet user complet.
     */
    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request) {
        log.debug("Tentative de connexion pour : {}", request.getEmail());

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getPassword()
                )
        );

        User user = userRepository.findByEmailAndActifTrue(request.getEmail())
                .orElseThrow(() -> new EntityNotFoundException("Utilisateur non trouvé ou inactif"));

        String accessToken = jwtService.generateToken(user);
        String refreshToken = jwtService.generateRefreshToken(user);

        log.info("Connexion réussie pour l'utilisateur : {}", request.getEmail());

        return LoginResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .tokenType("Bearer")
                .user(toUserInfo(user))
                .build();
    }

    /**
     * Renouvelle le token d'accès à partir d'un refresh token valide.
     */
    @Transactional(readOnly = true)
    public LoginResponse refresh(RefreshRequest request) {
        log.debug("Tentative de renouvellement du token");

        String email = jwtService.extractUsername(request.getRefreshToken());

        if (email == null) {
            throw new IllegalArgumentException("Refresh token invalide");
        }

        UserDetails userDetails = userDetailsService.loadUserByUsername(email);

        if (!jwtService.isTokenValid(request.getRefreshToken(), userDetails)) {
            throw new IllegalArgumentException("Refresh token expiré ou invalide");
        }

        User user = userRepository.findByEmailAndActifTrue(email)
                .orElseThrow(() -> new EntityNotFoundException("Utilisateur non trouvé ou inactif"));

        String newAccessToken = jwtService.generateToken(userDetails);
        String newRefreshToken = jwtService.generateRefreshToken(userDetails);

        log.info("Token renouvelé pour l'utilisateur : {}", email);

        return LoginResponse.builder()
                .accessToken(newAccessToken)
                .refreshToken(newRefreshToken)
                .tokenType("Bearer")
                .user(toUserInfo(user))
                .build();
    }

    /**
     * Récupère les informations de l'utilisateur actuellement connecté.
     */
    @Transactional(readOnly = true)
    public User getCurrentUser(String email) {
        return userRepository.findByEmailAndActifTrue(email)
                .orElseThrow(() -> new EntityNotFoundException("Utilisateur non trouvé"));
    }

    /** Convertit un User en UserInfo DTO pour la réponse de login. */
    private UserInfo toUserInfo(User user) {
        return UserInfo.builder()
                .id(user.getId())
                .nom(user.getNom())
                .prenom(user.getPrenom())
                .nomComplet(user.getPrenom() + " " + user.getNom())
                .email(user.getEmail())
                .role(user.getRole())
                .telephone(user.getTelephone())
                .avatar(user.getAvatar())
                .actif(user.isActif())
                .createdAt(user.getCreatedAt())
                .updatedAt(user.getUpdatedAt())
                .build();
    }
}
