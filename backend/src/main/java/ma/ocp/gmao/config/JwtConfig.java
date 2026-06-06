package ma.ocp.gmao.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

/**
 * Configuration des propriétés JWT lues depuis application.yml.
 * Contient le secret, la durée d'expiration du token et du refresh token.
 */
@Data
@Configuration
@ConfigurationProperties(prefix = "jwt")
public class JwtConfig {

    /** Clé secrète pour signer les tokens JWT */
    private String secret;

    /** Durée d'expiration du token d'accès en millisecondes (par défaut 24h) */
    private long expiration = 86400000L;

    /** Durée d'expiration du refresh token en millisecondes (par défaut 7 jours) */
    private long refreshExpiration = 604800000L;
}
