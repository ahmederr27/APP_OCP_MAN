package ma.ocp.gmao.domain.equipement;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;
import ma.ocp.gmao.common.BaseEntity;

import java.time.LocalDate;

/**
 * Entité représentant un équipement industriel de la Laverie de Benguerir.
 * Exemples : convoyeurs à bande, pompes centrifuges, cribles vibrants, etc.
 */
@Entity
@Table(name = "equipements")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
public class Equipement extends BaseEntity {

    /** Nom descriptif de l'équipement */
    @Column(name = "nom", nullable = false, length = 200)
    private String nom;

    /** Référence unique de l'équipement (ex: CB-01, PC-03) */
    @Column(name = "reference", nullable = false, unique = true, length = 100)
    private String reference;

    /** Catégorie de l'équipement (ex: Convoyeur, Pompe, Crible) */
    @Column(name = "categorie", length = 100)
    private String categorie;

    /** Localisation dans l'usine */
    @Column(name = "localisation", length = 200)
    private String localisation;

    /** Statut opérationnel de l'équipement */
    @Enumerated(EnumType.STRING)
    @Column(name = "statut", nullable = false, length = 20)
    @Builder.Default
    private StatutEquipement statut = StatutEquipement.ACTIF;

    /** Fabricant de l'équipement */
    @Column(name = "marque", length = 100)
    private String marque;

    /** Modèle de l'équipement */
    @Column(name = "modele", length = 100)
    private String modele;

    /** Date d'installation de l'équipement */
    @Column(name = "date_installation")
    private LocalDate dateInstallation;

    /** URL de l'image de l'équipement */
    @Column(name = "image", length = 500)
    private String image;

    /** Contenu du QR code pour identification terrain */
    @Column(name = "qr_code", length = 500)
    private String qrCode;

    /** Description technique de l'équipement */
    @Column(name = "description", columnDefinition = "TEXT")
    private String description;
}
