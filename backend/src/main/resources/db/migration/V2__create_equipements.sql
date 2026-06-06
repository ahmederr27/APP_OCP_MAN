-- ============================================================
-- Migration V2 : Création de la table des équipements
-- GMAO OCP Laverie de Benguerir
-- ============================================================

CREATE TABLE equipements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nom VARCHAR(200) NOT NULL,
    reference VARCHAR(100) NOT NULL UNIQUE,
    categorie VARCHAR(100),
    localisation VARCHAR(200),
    statut VARCHAR(20) NOT NULL DEFAULT 'ACTIF'
        CHECK (statut IN ('ACTIF', 'EN_PANNE', 'MAINTENANCE')),
    marque VARCHAR(100),
    modele VARCHAR(100),
    date_installation DATE,
    image VARCHAR(500),
    qr_code VARCHAR(500),
    description TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Index sur la référence pour les recherches par QR code
CREATE INDEX idx_equipements_reference ON equipements(reference);

-- Index sur le statut pour les filtres
CREATE INDEX idx_equipements_statut ON equipements(statut);

-- Index sur la catégorie
CREATE INDEX idx_equipements_categorie ON equipements(categorie);

-- Index sur la localisation
CREATE INDEX idx_equipements_localisation ON equipements(localisation);
