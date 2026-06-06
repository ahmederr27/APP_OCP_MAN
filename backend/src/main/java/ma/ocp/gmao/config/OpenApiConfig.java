package ma.ocp.gmao.config;

import io.swagger.v3.oas.annotations.enums.SecuritySchemeIn;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

/**
 * Configuration OpenAPI 3 / Swagger UI pour la documentation de l'API.
 * Accessible sur http://localhost:8080/swagger-ui.html
 */
@Configuration
@SecurityScheme(
    name = "bearerAuth",
    type = SecuritySchemeType.HTTP,
    scheme = "bearer",
    bearerFormat = "JWT",
    in = SecuritySchemeIn.HEADER,
    description = "Token JWT - Format: Bearer {token}"
)
public class OpenApiConfig {

    /**
     * Configuration de la documentation OpenAPI 3.
     */
    @Bean
    public OpenAPI gmaoOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("GMAO OCP Laverie de Benguerir - API")
                        .description("""
                                API REST de la Gestion de Maintenance Assistée par Ordinateur (GMAO)
                                pour le Groupe OCP, site de la Laverie de Benguerir (MIG/B/L).

                                **Rôles disponibles :**
                                - ADMIN : Accès complet
                                - RESPONSABLE : Validation et consultation
                                - INGENIEUR : Gestion technique
                                - TECHNICIEN : Opérations terrain

                                **Authentification :** JWT Bearer Token
                                """)
                        .version("1.0.0")
                        .contact(new Contact()
                                .name("Équipe GMAO OCP")
                                .email("gmao@ocp.ma")
                                .url("https://www.ocpgroup.ma"))
                        .license(new License()
                                .name("Propriétaire OCP Group")
                                .url("https://www.ocpgroup.ma")))
                .servers(List.of(
                        new Server()
                                .url("http://localhost:8080")
                                .description("Serveur de développement local")));
    }
}
