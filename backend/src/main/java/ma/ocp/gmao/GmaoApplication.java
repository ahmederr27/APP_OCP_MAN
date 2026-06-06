package ma.ocp.gmao;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * Point d'entrée principal de l'application GMAO OCP Laverie de Benguerir.
 * Gestion de Maintenance Assistée par Ordinateur - Groupe OCP (MIG/B/L)
 */
@SpringBootApplication
@EnableAsync
@EnableScheduling
public class GmaoApplication {

    public static void main(String[] args) {
        SpringApplication.run(GmaoApplication.class, args);
    }
}
