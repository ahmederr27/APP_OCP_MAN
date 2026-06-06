-- ============================================================
-- Migration V1 : Création de la table des utilisateurs
-- GMAO OCP Laverie de Benguerir
-- ============================================================

CREATE TABLE utilisateurs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('ADMIN', 'RESPONSABLE', 'INGENIEUR', 'TECHNICIEN')),
    telephone VARCHAR(20),
    avatar VARCHAR(500),
    actif BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Index sur l'email pour les recherches d'authentification
CREATE INDEX idx_utilisateurs_email ON utilisateurs(email);

-- Index sur le rôle pour les filtres par rôle
CREATE INDEX idx_utilisateurs_role ON utilisateurs(role);

-- Index sur actif pour filtrer les comptes actifs
CREATE INDEX idx_utilisateurs_actif ON utilisateurs(actif);

-- Table des refresh tokens
CREATE TABLE refresh_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    token VARCHAR(500) NOT NULL UNIQUE,
    utilisateur_id UUID NOT NULL REFERENCES utilisateurs(id) ON DELETE CASCADE,
    expire_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_refresh_tokens_token ON refresh_tokens(token);
CREATE INDEX idx_refresh_tokens_utilisateur ON refresh_tokens(utilisateur_id);
