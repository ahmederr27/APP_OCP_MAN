-- ============================================================
-- Migration V5 : Données initiales de test
-- GMAO OCP Laverie de Benguerir
-- ============================================================

-- -----------------------------------------------
-- Utilisateurs (mots de passe : Admin123! hashé BCrypt)
-- Hash BCrypt de "Admin123!"
-- -----------------------------------------------
INSERT INTO utilisateurs (id, nom, prenom, email, password, role, telephone, actif) VALUES
(
    'a0000001-0000-0000-0000-000000000001',
    'Administrateur',
    'Système',
    'admin@ocp.ma',
    '$2a$12$Wqm80eYjwwJ07eVYP0u/Q.e7sIoredxzWPpulyt73ByEXcnV8p2nC',
    'ADMIN',
    '+212 5 24 00 00 01',
    TRUE
),
(
    'a0000001-0000-0000-0000-000000000002',
    'Benali',
    'Karim',
    'responsable@ocp.ma',
    '$2a$12$Wqm80eYjwwJ07eVYP0u/Q.e7sIoredxzWPpulyt73ByEXcnV8p2nC',
    'RESPONSABLE',
    '+212 5 24 00 00 02',
    TRUE
),
(
    'a0000001-0000-0000-0000-000000000003',
    'Alaoui',
    'Youssef',
    'ingenieur@ocp.ma',
    '$2a$12$Wqm80eYjwwJ07eVYP0u/Q.e7sIoredxzWPpulyt73ByEXcnV8p2nC',
    'INGENIEUR',
    '+212 5 24 00 00 03',
    TRUE
),
(
    'a0000001-0000-0000-0000-000000000004',
    'Cherkaoui',
    'Hassan',
    'technicien@ocp.ma',
    '$2a$12$Wqm80eYjwwJ07eVYP0u/Q.e7sIoredxzWPpulyt73ByEXcnV8p2nC',
    'TECHNICIEN',
    '+212 5 24 00 00 04',
    TRUE
),
(
    'a0000001-0000-0000-0000-000000000005',
    'Idrissi',
    'Mohamed',
    'technicien2@ocp.ma',
    '$2a$12$Wqm80eYjwwJ07eVYP0u/Q.e7sIoredxzWPpulyt73ByEXcnV8p2nC',
    'TECHNICIEN',
    '+212 5 24 00 00 05',
    TRUE
);

-- -----------------------------------------------
-- Fournisseurs
-- -----------------------------------------------
INSERT INTO fournisseurs (id, nom, contact, email, telephone, adresse, pays) VALUES
(
    'b0000001-0000-0000-0000-000000000001',
    'SKF Maroc',
    'Direction Commerciale',
    'commercial@skf.ma',
    '+212 5 22 00 10 00',
    'Zone Industrielle, Casablanca',
    'Maroc'
),
(
    'b0000001-0000-0000-0000-000000000002',
    'Atlas Hydraulique',
    'Service Technique',
    'technique@atlas-hydraulique.ma',
    '+212 5 24 00 20 00',
    'Route de Marrakech, Benguerir',
    'Maroc'
),
(
    'b0000001-0000-0000-0000-000000000003',
    'OCP Achats Centraux',
    'Service Approvisionnement',
    'achats@ocp.ma',
    '+212 5 23 90 00 00',
    'BP 118, Khouribga',
    'Maroc'
),
(
    'b0000001-0000-0000-0000-000000000004',
    'Siemens Maroc',
    'Support Technique',
    'support@siemens.ma',
    '+212 5 22 00 30 00',
    'Complexe industriel, Casablanca',
    'Maroc'
);

-- -----------------------------------------------
-- Équipements de la Laverie de Benguerir
-- -----------------------------------------------

-- Convoyeurs à bande
INSERT INTO equipements (id, nom, reference, categorie, localisation, statut, marque, modele, date_installation) VALUES
(
    'c0000001-0000-0000-0000-000000000001',
    'Convoyeur à bande CB-01',
    'CB-01',
    'Convoyeur',
    'Atelier manutention - Zone A',
    'ACTIF',
    'REXNORD',
    'CB-800/50',
    '2018-03-15'
),
(
    'c0000001-0000-0000-0000-000000000002',
    'Convoyeur à bande CB-02',
    'CB-02',
    'Convoyeur',
    'Atelier manutention - Zone A',
    'ACTIF',
    'REXNORD',
    'CB-800/50',
    '2018-03-15'
),
(
    'c0000001-0000-0000-0000-000000000003',
    'Convoyeur à bande CB-03',
    'CB-03',
    'Convoyeur',
    'Atelier manutention - Zone B',
    'EN_PANNE',
    'REXNORD',
    'CB-1000/60',
    '2019-06-20'
),
(
    'c0000001-0000-0000-0000-000000000004',
    'Convoyeur à bande CB-04',
    'CB-04',
    'Convoyeur',
    'Atelier manutention - Zone B',
    'ACTIF',
    'REXNORD',
    'CB-1000/60',
    '2019-06-20'
),
(
    'c0000001-0000-0000-0000-000000000005',
    'Convoyeur à bande CB-05',
    'CB-05',
    'Convoyeur',
    'Atelier manutention - Zone C',
    'MAINTENANCE',
    'REXNORD',
    'CB-1200/70',
    '2020-01-10'
);

-- Pompes centrifuges
INSERT INTO equipements (id, nom, reference, categorie, localisation, statut, marque, modele, date_installation) VALUES
(
    'c0000002-0000-0000-0000-000000000001',
    'Pompe centrifuge PC-01',
    'PC-01',
    'Pompe',
    'Station de pompage - Niveau 1',
    'ACTIF',
    'WARMAN',
    'AH-150',
    '2017-09-01'
),
(
    'c0000002-0000-0000-0000-000000000002',
    'Pompe centrifuge PC-02',
    'PC-02',
    'Pompe',
    'Station de pompage - Niveau 1',
    'ACTIF',
    'WARMAN',
    'AH-150',
    '2017-09-01'
),
(
    'c0000002-0000-0000-0000-000000000003',
    'Pompe centrifuge PC-03',
    'PC-03',
    'Pompe',
    'Station de pompage - Niveau 2',
    'EN_PANNE',
    'WARMAN',
    'AH-200',
    '2019-04-12'
),
(
    'c0000002-0000-0000-0000-000000000004',
    'Pompe centrifuge PC-04',
    'PC-04',
    'Pompe',
    'Station de pompage - Niveau 2',
    'ACTIF',
    'WARMAN',
    'AH-200',
    '2019-04-12'
);

-- Cribles vibrants
INSERT INTO equipements (id, nom, reference, categorie, localisation, statut, marque, modele, date_installation) VALUES
(
    'c0000003-0000-0000-0000-000000000001',
    'Crible vibrant CV-01',
    'CV-01',
    'Crible',
    'Unité de criblage - Hall principal',
    'ACTIF',
    'METSO',
    'CVS-1836',
    '2016-11-20'
),
(
    'c0000003-0000-0000-0000-000000000002',
    'Crible vibrant CV-02',
    'CV-02',
    'Crible',
    'Unité de criblage - Hall principal',
    'ACTIF',
    'METSO',
    'CVS-1836',
    '2016-11-20'
),
(
    'c0000003-0000-0000-0000-000000000003',
    'Crible vibrant CV-03',
    'CV-03',
    'Crible',
    'Unité de criblage - Hall secondaire',
    'MAINTENANCE',
    'METSO',
    'CVS-2048',
    '2021-02-14'
);

-- Hydrocyclones
INSERT INTO equipements (id, nom, reference, categorie, localisation, statut, marque, modele, date_installation) VALUES
(
    'c0000004-0000-0000-0000-000000000001',
    'Hydrocyclone HC-01',
    'HC-01',
    'Hydrocyclone',
    'Unité de classification - Zone D',
    'ACTIF',
    'KREBS',
    'D26BC',
    '2018-07-05'
),
(
    'c0000004-0000-0000-0000-000000000002',
    'Hydrocyclone HC-02',
    'HC-02',
    'Hydrocyclone',
    'Unité de classification - Zone D',
    'ACTIF',
    'KREBS',
    'D26BC',
    '2018-07-05'
),
(
    'c0000004-0000-0000-0000-000000000003',
    'Hydrocyclone HC-03',
    'HC-03',
    'Hydrocyclone',
    'Unité de classification - Zone E',
    'ACTIF',
    'KREBS',
    'D33BC',
    '2020-10-18'
);

-- Filtres presse
INSERT INTO equipements (id, nom, reference, categorie, localisation, statut, marque, modele, date_installation) VALUES
(
    'c0000005-0000-0000-0000-000000000001',
    'Filtre presse FP-01',
    'FP-01',
    'Filtre',
    'Unité de filtration - Bâtiment F',
    'ACTIF',
    'ANDRITZ',
    'VPA-200',
    '2015-05-22'
),
(
    'c0000005-0000-0000-0000-000000000002',
    'Filtre presse FP-02',
    'FP-02',
    'Filtre',
    'Unité de filtration - Bâtiment F',
    'EN_PANNE',
    'ANDRITZ',
    'VPA-200',
    '2015-05-22'
);

-- Agitateurs
INSERT INTO equipements (id, nom, reference, categorie, localisation, statut, marque, modele, date_installation) VALUES
(
    'c0000006-0000-0000-0000-000000000001',
    'Agitateur AG-01',
    'AG-01',
    'Agitateur',
    'Bacs de conditionnement - Zone G',
    'ACTIF',
    'LIGHTNIN',
    'TS-200',
    '2017-03-30'
),
(
    'c0000006-0000-0000-0000-000000000002',
    'Agitateur AG-02',
    'AG-02',
    'Agitateur',
    'Bacs de conditionnement - Zone G',
    'ACTIF',
    'LIGHTNIN',
    'TS-200',
    '2017-03-30'
),
(
    'c0000006-0000-0000-0000-000000000003',
    'Agitateur AG-03',
    'AG-03',
    'Agitateur',
    'Bacs de conditionnement - Zone H',
    'ACTIF',
    'LIGHTNIN',
    'TS-300',
    '2021-08-15'
);

-- -----------------------------------------------
-- Pièces de rechange
-- -----------------------------------------------
INSERT INTO pieces_rechange (id, reference, designation, categorie, quantite_stock, seuil_minimum, unite, prix_unitaire, fournisseur_id) VALUES
(
    'd0000001-0000-0000-0000-000000000001',
    'ROUL-SKF-6205',
    'Roulement à billes SKF 6205',
    'Roulement',
    25,
    10,
    'unité',
    85.00,
    'b0000001-0000-0000-0000-000000000001'
),
(
    'd0000001-0000-0000-0000-000000000002',
    'ROUL-SKF-6206',
    'Roulement à billes SKF 6206',
    'Roulement',
    20,
    10,
    'unité',
    95.00,
    'b0000001-0000-0000-0000-000000000001'
),
(
    'd0000001-0000-0000-0000-000000000003',
    'ROUL-SKF-6207',
    'Roulement à billes SKF 6207',
    'Roulement',
    3,
    10,
    'unité',
    105.00,
    'b0000001-0000-0000-0000-000000000001'
),
(
    'd0000001-0000-0000-0000-000000000004',
    'ROUL-SKF-6208',
    'Roulement à billes SKF 6208',
    'Roulement',
    18,
    10,
    'unité',
    120.00,
    'b0000001-0000-0000-0000-000000000001'
),
(
    'd0000002-0000-0000-0000-000000000001',
    'JOINT-ETN-40',
    'Joint d''étanchéité 40mm',
    'Joint',
    50,
    15,
    'unité',
    35.00,
    'b0000001-0000-0000-0000-000000000002'
),
(
    'd0000002-0000-0000-0000-000000000002',
    'JOINT-ETN-60',
    'Joint d''étanchéité 60mm',
    'Joint',
    4,
    15,
    'unité',
    45.00,
    'b0000001-0000-0000-0000-000000000002'
),
(
    'd0000002-0000-0000-0000-000000000003',
    'JOINT-ETN-80',
    'Joint d''étanchéité 80mm',
    'Joint',
    35,
    15,
    'unité',
    55.00,
    'b0000001-0000-0000-0000-000000000002'
),
(
    'd0000003-0000-0000-0000-000000000001',
    'COUR-TRAP-A60',
    'Courroie trapézoïdale A60',
    'Courroie',
    12,
    5,
    'unité',
    180.00,
    'b0000001-0000-0000-0000-000000000003'
),
(
    'd0000003-0000-0000-0000-000000000002',
    'COUR-TRAP-B70',
    'Courroie trapézoïdale B70',
    'Courroie',
    2,
    5,
    'unité',
    220.00,
    'b0000001-0000-0000-0000-000000000003'
),
(
    'd0000004-0000-0000-0000-000000000001',
    'FILTH-HYD-10',
    'Filtre hydraulique 10 microns',
    'Filtre',
    30,
    8,
    'unité',
    320.00,
    'b0000001-0000-0000-0000-000000000002'
),
(
    'd0000004-0000-0000-0000-000000000002',
    'FILTH-HYD-25',
    'Filtre hydraulique 25 microns',
    'Filtre',
    25,
    8,
    'unité',
    280.00,
    'b0000001-0000-0000-0000-000000000002'
),
(
    'd0000005-0000-0000-0000-000000000001',
    'GARN-MEC-45',
    'Garniture mécanique 45mm',
    'Garniture',
    8,
    4,
    'unité',
    650.00,
    'b0000001-0000-0000-0000-000000000002'
),
(
    'd0000005-0000-0000-0000-000000000002',
    'GARN-MEC-65',
    'Garniture mécanique 65mm',
    'Garniture',
    6,
    4,
    'unité',
    820.00,
    'b0000001-0000-0000-0000-000000000002'
),
(
    'd0000006-0000-0000-0000-000000000001',
    'TOLE-BLIND-6',
    'Tôle de blindage 6mm - 1000x500',
    'Blindage',
    40,
    10,
    'unité',
    450.00,
    'b0000001-0000-0000-0000-000000000003'
),
(
    'd0000006-0000-0000-0000-000000000002',
    'TOLE-BLIND-8',
    'Tôle de blindage 8mm - 1000x500',
    'Blindage',
    3,
    10,
    'unité',
    580.00,
    'b0000001-0000-0000-0000-000000000003'
);

-- -----------------------------------------------
-- Interventions de démonstration
-- -----------------------------------------------
INSERT INTO interventions (id, titre, description, statut, priorite, equipement_id, technicien_id, ingenieur_id, date_debut, date_fin, duree_estimee) VALUES
(
    'e0000001-0000-0000-0000-000000000001',
    'Remplacement roulement convoyeur CB-03',
    'Le roulement du tambour moteur du convoyeur CB-03 présente des vibrations anormales et un échauffement excessif. Remplacement préventif nécessaire.',
    'EN_COURS',
    'HAUTE',
    'c0000001-0000-0000-0000-000000000003',
    'a0000001-0000-0000-0000-000000000004',
    'a0000001-0000-0000-0000-000000000003',
    '2026-06-03 08:00:00',
    NULL,
    8
),
(
    'e0000001-0000-0000-0000-000000000002',
    'Révision pompe centrifuge PC-03',
    'Perte de débit constatée sur la pompe PC-03. Vérification de la garniture mécanique et des roulements.',
    'EN_ATTENTE',
    'HAUTE',
    'c0000002-0000-0000-0000-000000000003',
    'a0000001-0000-0000-0000-000000000005',
    'a0000001-0000-0000-0000-000000000003',
    NULL,
    NULL,
    12
),
(
    'e0000001-0000-0000-0000-000000000003',
    'Maintenance préventive filtre presse FP-02',
    'Maintenance préventive trimestrielle : vérification des plateaux, joints et système hydraulique.',
    'TERMINE',
    'MOYENNE',
    'c0000005-0000-0000-0000-000000000002',
    'a0000001-0000-0000-0000-000000000004',
    'a0000001-0000-0000-0000-000000000003',
    '2026-05-28 07:00:00',
    '2026-05-28 16:00:00',
    9
),
(
    'e0000001-0000-0000-0000-000000000004',
    'Remplacement courroies convoyeur CB-05',
    'Usure excessive des courroies trapézoïdales sur le convoyeur CB-05. Arrêt programmé pour remplacement.',
    'EN_COURS',
    'MOYENNE',
    'c0000001-0000-0000-0000-000000000005',
    'a0000001-0000-0000-0000-000000000005',
    'a0000001-0000-0000-0000-000000000003',
    '2026-06-04 06:00:00',
    NULL,
    6
),
(
    'e0000001-0000-0000-0000-000000000005',
    'Inspection crible vibrant CV-03',
    'Vérification de l''état des tamis et des ressorts du crible CV-03 suite à baisse de rendement.',
    'EN_ATTENTE',
    'BASSE',
    'c0000003-0000-0000-0000-000000000003',
    'a0000001-0000-0000-0000-000000000004',
    'a0000001-0000-0000-0000-000000000003',
    NULL,
    NULL,
    4
);

-- -----------------------------------------------
-- Notifications initiales
-- -----------------------------------------------
INSERT INTO notifications (id, titre, message, type, destinataire_id, lu) VALUES
(
    'f0000001-0000-0000-0000-000000000001',
    'Stock critique : Roulement SKF 6207',
    'Le stock du roulement SKF 6207 (ROUL-SKF-6207) est inférieur au seuil minimum. Quantité actuelle : 3 / Seuil : 10.',
    'ALERTE_STOCK',
    'a0000001-0000-0000-0000-000000000001',
    FALSE
),
(
    'f0000001-0000-0000-0000-000000000002',
    'Stock critique : Joint d''étanchéité 60mm',
    'Le stock du joint JOINT-ETN-60 est inférieur au seuil minimum. Quantité actuelle : 4 / Seuil : 15.',
    'ALERTE_STOCK',
    'a0000001-0000-0000-0000-000000000001',
    FALSE
),
(
    'f0000001-0000-0000-0000-000000000003',
    'Nouvelle intervention assignée',
    'L''intervention "Remplacement roulement convoyeur CB-03" vous a été assignée. Priorité : HAUTE.',
    'INTERVENTION',
    'a0000001-0000-0000-0000-000000000004',
    FALSE
),
(
    'f0000001-0000-0000-0000-000000000004',
    'Stock critique : Courroie trapézoïdale B70',
    'Le stock de la courroie COUR-TRAP-B70 est inférieur au seuil minimum. Quantité actuelle : 2 / Seuil : 5.',
    'ALERTE_STOCK',
    'a0000001-0000-0000-0000-000000000003',
    FALSE
),
(
    'f0000001-0000-0000-0000-000000000005',
    'Stock critique : Tôle de blindage 8mm',
    'Le stock de la tôle TOLE-BLIND-8 est inférieur au seuil minimum. Quantité actuelle : 3 / Seuil : 10.',
    'ALERTE_STOCK',
    'a0000001-0000-0000-0000-000000000002',
    FALSE
);
