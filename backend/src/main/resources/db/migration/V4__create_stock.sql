-- ============================================================
-- Migration V4 : Création des tables stock et fournisseurs
-- GMAO OCP Laverie de Benguerir
-- ============================================================

-- Table des fournisseurs
CREATE TABLE fournisseurs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nom VARCHAR(200) NOT NULL,
    contact VARCHAR(150),
    email VARCHAR(150),
    telephone VARCHAR(30),
    adresse TEXT,
    pays VARCHAR(100) DEFAULT 'Maroc',
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_fournisseurs_nom ON fournisseurs(nom);

-- Table des pièces de rechange
CREATE TABLE pieces_rechange (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reference VARCHAR(100) NOT NULL UNIQUE,
    designation VARCHAR(300) NOT NULL,
    categorie VARCHAR(100),
    quantite_stock INT NOT NULL DEFAULT 0,
    seuil_minimum INT NOT NULL DEFAULT 5,
    unite VARCHAR(50) DEFAULT 'unité',
    prix_unitaire DECIMAL(12, 2),
    fournisseur_id UUID REFERENCES fournisseurs(id),
    image VARCHAR(500),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Index sur la référence
CREATE INDEX idx_pieces_reference ON pieces_rechange(reference);

-- Index sur la catégorie
CREATE INDEX idx_pieces_categorie ON pieces_rechange(categorie);

-- Index sur le fournisseur
CREATE INDEX idx_pieces_fournisseur ON pieces_rechange(fournisseur_id);

-- Index pour détecter les stocks critiques
CREATE INDEX idx_pieces_stock_critique ON pieces_rechange(quantite_stock, seuil_minimum);

-- Ajout de la contrainte FK pour intervention_pieces maintenant que pieces_rechange existe
ALTER TABLE intervention_pieces
    ADD CONSTRAINT fk_intervention_pieces_piece
    FOREIGN KEY (piece_id) REFERENCES pieces_rechange(id);

-- Table des mouvements de stock
CREATE TABLE mouvements_stock (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    piece_id UUID NOT NULL REFERENCES pieces_rechange(id),
    type_mouvement VARCHAR(10) NOT NULL CHECK (type_mouvement IN ('ENTREE', 'SORTIE')),
    quantite INT NOT NULL,
    motif VARCHAR(500),
    intervention_id UUID REFERENCES interventions(id),
    user_id UUID NOT NULL REFERENCES utilisateurs(id),
    date_mouvement TIMESTAMP NOT NULL DEFAULT NOW(),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_mouvements_piece ON mouvements_stock(piece_id);
CREATE INDEX idx_mouvements_type ON mouvements_stock(type_mouvement);
CREATE INDEX idx_mouvements_date ON mouvements_stock(date_mouvement);
CREATE INDEX idx_mouvements_intervention ON mouvements_stock(intervention_id);

-- Table des notifications
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    titre VARCHAR(300) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) NOT NULL DEFAULT 'INFO',
    destinataire_id UUID REFERENCES utilisateurs(id),
    lu BOOLEAN NOT NULL DEFAULT FALSE,
    lien VARCHAR(500),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notifications_destinataire ON notifications(destinataire_id);
CREATE INDEX idx_notifications_lu ON notifications(lu);
CREATE INDEX idx_notifications_created_at ON notifications(created_at);

-- Table des messages chat interne
CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    expediteur_id UUID NOT NULL REFERENCES utilisateurs(id),
    destinataire_id UUID NOT NULL REFERENCES utilisateurs(id),
    contenu TEXT NOT NULL,
    lu BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_messages_expediteur ON messages(expediteur_id);
CREATE INDEX idx_messages_destinataire ON messages(destinataire_id);
CREATE INDEX idx_messages_lu ON messages(lu);
CREATE INDEX idx_messages_created_at ON messages(created_at);
