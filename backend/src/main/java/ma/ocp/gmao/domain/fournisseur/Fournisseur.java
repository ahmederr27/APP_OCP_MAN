package ma.ocp.gmao.domain.fournisseur;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;
import ma.ocp.gmao.common.BaseEntity;

/**
 * Entité représentant un fournisseur de pièces de rechange.
 */
@Entity
@Table(name = "fournisseurs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
public class Fournisseur extends BaseEntity {

    /** Raison sociale du fournisseur */
    @Column(name = "nom", nullable = false, length = 200)
    private String nom;

    /** Nom du contact principal */
    @Column(name = "contact", length = 150)
    private String contact;

    /** Adresse email du fournisseur */
    @Column(name = "email", length = 150)
    private String email;

    /** Numéro de téléphone */
    @Column(name = "telephone", length = 30)
    private String telephone;

    /** Adresse postale */
    @Column(name = "adresse", columnDefinition = "TEXT")
    private String adresse;

    /** Pays du fournisseur */
    @Column(name = "pays", length = 100)
    @Builder.Default
    private String pays = "Maroc";
}
