-- ============================================================
-- Migration V6 : Table des messages du chat interne
-- ============================================================

CREATE TABLE IF NOT EXISTS messages (
    id           UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    expediteur_id UUID        NOT NULL REFERENCES utilisateurs(id),
    destinataire_id UUID      NOT NULL REFERENCES utilisateurs(id),
    contenu      TEXT         NOT NULL,
    lu           BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at   TIMESTAMP    NOT NULL DEFAULT NOW(),
    updated_at   TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_messages_expediteur  ON messages(expediteur_id);
CREATE INDEX IF NOT EXISTS idx_messages_destinataire ON messages(destinataire_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at  ON messages(created_at DESC);

-- Quelques messages de démonstration entre admin et ingénieur
INSERT INTO messages (id, expediteur_id, destinataire_id, contenu, lu) VALUES
(
    'fab00001-0000-0000-0000-000000000001',
    'a0000001-0000-0000-0000-000000000001',
    'a0000001-0000-0000-0000-000000000003',
    'Bonjour, le convoyeur CB-03 est en cours de réparation. Merci de prévenir l''équipe.',
    TRUE
),
(
    'fab00001-0000-0000-0000-000000000002',
    'a0000001-0000-0000-0000-000000000003',
    'a0000001-0000-0000-0000-000000000001',
    'Reçu. L''intervention est planifiée pour demain matin avec Mehdi.',
    TRUE
),
(
    'fab00001-0000-0000-0000-000000000003',
    'a0000001-0000-0000-0000-000000000002',
    'a0000001-0000-0000-0000-000000000001',
    'Rappel : le stock de roulements SKF 6205 est critique (2 unités restantes).',
    FALSE
)
ON CONFLICT (id) DO NOTHING;
