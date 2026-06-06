package ma.ocp.gmao.domain.user;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;
import ma.ocp.gmao.common.BaseEntity;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;

/**
 * Entité utilisateur - représente un agent OCP avec un rôle dans le système GMAO.
 * Implémente UserDetails de Spring Security pour l'authentification JWT.
 */
@Entity
@Table(name = "utilisateurs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
public class User extends BaseEntity implements UserDetails {

    /** Nom de famille */
    @Column(name = "nom", nullable = false, length = 100)
    private String nom;

    /** Prénom */
    @Column(name = "prenom", nullable = false, length = 100)
    private String prenom;

    /** Adresse email unique - utilisée comme identifiant de connexion */
    @Column(name = "email", nullable = false, unique = true, length = 150)
    private String email;

    /** Mot de passe haché (BCrypt) */
    @Column(name = "password", nullable = false)
    private String password;

    /** Rôle de l'utilisateur dans l'application */
    @Enumerated(EnumType.STRING)
    @Column(name = "role", nullable = false, length = 20)
    private Role role;

    /** Numéro de téléphone */
    @Column(name = "telephone", length = 20)
    private String telephone;

    /** URL de l'avatar de profil */
    @Column(name = "avatar", length = 500)
    private String avatar;

    /** Indique si le compte est actif */
    @Column(name = "actif", nullable = false)
    @Builder.Default
    private boolean actif = true;

    // -----------------------------------------------
    // Implémentation de UserDetails (Spring Security)
    // -----------------------------------------------

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        // Préfixe ROLE_ requis par Spring Security
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
    }

    @Override
    public String getUsername() {
        // L'email est utilisé comme identifiant unique de connexion
        return email;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return actif;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return actif;
    }

    /**
     * Retourne le nom complet de l'utilisateur
     */
    public String getNomComplet() {
        return prenom + " " + nom;
    }
}
