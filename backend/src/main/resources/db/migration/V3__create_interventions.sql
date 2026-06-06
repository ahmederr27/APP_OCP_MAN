-- ============================================================
-- Migration V3 : Création de la table des interventions
-- GMAO OCP Laverie de Benguerir
-- ============================================================

CREATE TABLE interventions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    titre VARCHAR(300) NOT NULL,
    description TEXT,
    statut VARCHAR(20) NOT NULL DEFAULT 'EN_ATTENTE'
        CHECK (statut IN ('EN_ATTENTE', 'EN_COURS', 'TERMINE', 'ANNULE')),
    priorite VARCHAR(10) NOT NULL DEFAULT 'MOYENNE'
        CHECK (priorite IN ('HAUTE', 'MOYENNE', 'BASSE')),
    equipement_id UUID NOT NULL REFERENCES equipements(id),
    technicien_id UUID REFERENCES utilisateurs(id),
    ingenieur_id UUID REFERENCES utilisateurs(id),
    date_debut TIMESTAMP,
    date_fin TIMESTAMP,
    duree_estimee INT,
    rapport TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Index sur le statut pour les filtres
CREATE INDEX idx_interventions_statut ON interventions(statut);

-- Index sur la priorité
CREATE INDEX idx_interventions_priorite ON interventions(priorite);

-- Index sur l'équipement
CREATE INDEX idx_interventions_equipement ON interventions(equipement_id);

-- Index sur le technicien
CREATE INDEX idx_interventions_technicien ON interventions(technicien_id);

-- Index sur l'ingénieur
CREATE INDEX idx_interventions_ingenieur ON interventions(ingenieur_id);

-- Index sur les dates pour le calendrier
CREATE INDEX idx_interventions_date_debut ON interventions(date_debut);
CREATE INDEX idx_interventions_date_fin ON interventions(date_fin);

-- Table de liaison interventions / pièces utilisées
CREATE TABLE intervention_pieces (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    intervention_id UUID NOT NULL REFERENCES interventions(id) ON DELETE CASCADE,
    piece_id UUID NOT NULL,
    quantite INT NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_intervention_pieces_intervention ON intervention_pieces(intervention_id);
CREATE INDEX idx_intervention_pieces_piece ON intervention_pieces(piece_id);
