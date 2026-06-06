# GMAO OCP — Laverie de Benguerir
# Stack : Spring Boot 3 + React 18 + TypeScript + PostgreSQL

## Contexte du projet
Application web de Gestion de Maintenance Assistée par Ordinateur (GMAO)
pour le Groupe OCP, site de la Laverie de Benguerir (MIG/B/L).
Développée dans le cadre d'un stage de fin d'études BTS DAI.
Période de stage : 04/05/2026 – 29/05/2026

---

## Stack technique

### Backend
- Java 21 (LTS)
- Spring Boot 3.2
- Spring Security 6 + JWT (jjwt 0.12)
- Spring Data JPA + Hibernate
- PostgreSQL 16
- Flyway (migrations base de données)
- Lombok
- MapStruct (mapping DTO)
- OpenAPI 3 / Swagger UI
- JavaMailSender (notifications email)
- iText / OpenPDF (export PDF)
- Apache POI (export Excel)
- WebSocket STOMP + SockJS (notifications temps réel)

### Frontend
- React 18
- TypeScript 5
- Vite 5
- React Router v6
- Tailwind CSS 3
- Shadcn/ui (composants UI professionnels)
- Axios (appels API)
- TanStack Query v5 (cache + gestion état serveur)
- TanStack Table v8 (tableaux avancés)
- Recharts (graphiques dashboard)
- React Hook Form + Zod (formulaires + validation)
- Zustand (état global)
- Lucide React (icônes)
- React Hot Toast (notifications)
- date-fns (gestion des dates)
- FullCalendar (calendrier interventions)
- html5-qrcode (scanner QR)
- QRCode.js (génération QR)

### Outils de développement
- Git / GitHub
- IntelliJ IDEA (backend)
- VS Code (frontend)
- Postman (tests API)
- pgAdmin (base de données)
- Docker (après finalisation)

---

## Architecture du projet

```
gmao-ocp/
├── CLAUDE.md
├── backend/                              # Spring Boot 3
│   ├── src/main/java/ma/ocp/gmao/
│   │   ├── GmaoApplication.java
│   │   ├── config/
│   │   │   ├── SecurityConfig.java
│   │   │   ├── JwtConfig.java
│   │   │   ├── WebSocketConfig.java
│   │   │   ├── OpenApiConfig.java
│   │   │   └── CorsConfig.java
│   │   ├── auth/
│   │   │   ├── AuthController.java
│   │   │   ├── AuthService.java
│   │   │   ├── JwtService.java
│   │   │   ├── JwtAuthFilter.java
│   │   │   └── dto/
│   │   ├── domain/
│   │   │   ├── user/
│   │   │   ├── intervention/
│   │   │   ├── equipement/
│   │   │   ├── technicien/
│   │   │   ├── stock/
│   │   │   ├── fournisseur/
│   │   │   ├── notification/
│   │   │   └── rapport/
│   │   ├── common/
│   │   │   ├── ApiResponse.java
│   │   │   ├── PageResponse.java
│   │   │   ├── GlobalExceptionHandler.java
│   │   │   └── BaseEntity.java
│   │   └── websocket/
│   │       └── NotificationWebSocket.java
│   ├── src/main/resources/
│   │   ├── application.yml
│   │   ├── application-dev.yml
│   │   └── db/migration/
│   │       ├── V1__create_users.sql
│   │       ├── V2__create_equipements.sql
│   │       ├── V3__create_interventions.sql
│   │       ├── V4__create_stock.sql
│   │       └── V5__insert_data.sql
│   └── pom.xml
│
└── frontend/                             # React 18 + TypeScript
    ├── src/
    │   ├── main.tsx
    │   ├── App.tsx
    │   ├── types/
    │   ├── api/
    │   ├── hooks/
    │   ├── store/
    │   │   └── authStore.ts
    │   ├── components/
    │   │   ├── layout/
    │   │   └── ui/
    │   ├── pages/
    │   └── router/
    ├── package.json
    ├── tsconfig.json
    ├── vite.config.ts
    └── tailwind.config.ts
```

---

## Modules

1. Authentification — JWT Spring Security, 4 rôles, accès différencié
2. Interventions — CRUD, statuts, priorités, pièces consommées, historique
3. Equipements — inventaire, fiche technique, QR code, historique pannes
4. Techniciens — profils, compétences, planning, charge de travail
5. Stock pièces de rechange — inventaire, entrées/sorties, alertes seuil, fournisseurs
6. Dashboard — KPIs temps réel, graphiques Recharts, MTTR, taux de résolution
7. Calendrier — FullCalendar des interventions par technicien
8. Notifications — WebSocket temps réel, alertes stock critique
9. Rapports — PDF avec iText + Excel avec Apache POI
10. Chat interne — WebSocket STOMP entre utilisateurs

---

## Rôles et permissions

| Fonctionnalité       | Administrateur | Responsable   | Ingénieur          | Technicien           |
|----------------------|---------------|---------------|--------------------|----------------------|
| Gestion utilisateurs | CRUD          | NON           | NON                | NON                  |
| Interventions        | CRUD          | validation    | création/suivi     | voir les siennes     |
| Equipements          | CRUD          | lecture       | CRUD               | lecture              |
| Stock pièces         | CRUD          | lecture       | CRUD               | déclarer utilisées   |
| Fournisseurs         | CRUD          | lecture       | CRUD               | NON                  |
| Dashboard            | complet       | complet       | partiel            | NON                  |
| Rapports PDF/Excel   | OUI           | OUI           | OUI                | NON                  |
| Notifications        | toutes        | toutes        | toutes             | les siennes          |

---

## Entités JPA principales

### User
id (UUID), nom, prenom, email, password, role (enum : ADMIN/RESPONSABLE/INGENIEUR/TECHNICIEN),
telephone, avatar, actif (boolean), createdAt, updatedAt

### Intervention
id (UUID), titre, description, statut (enum : EN_ATTENTE/EN_COURS/TERMINE/ANNULE),
priorite (enum : HAUTE/MOYENNE/BASSE), equipement (ManyToOne), technicien (ManyToOne),
ingenieur (ManyToOne), dateDebut (LocalDateTime), dateFin (LocalDateTime),
dureeEstimee (int), rapport (Text), createdAt, updatedAt

### Equipement
id (UUID), nom, reference (unique), categorie, localisation,
statut (enum : ACTIF/EN_PANNE/MAINTENANCE), marque, modele,
dateInstallation (LocalDate), image, qrCode, createdAt, updatedAt

### PieceRechange
id (UUID), reference (unique), designation, categorie,
quantiteStock (int), seuilMinimum (int), unite, prixUnitaire (BigDecimal),
fournisseur (ManyToOne), image, createdAt, updatedAt

### MouvementStock
id (UUID), piece (ManyToOne), type (enum : ENTREE/SORTIE),
quantite (int), motif, intervention (ManyToOne nullable),
user (ManyToOne), dateMouvement (LocalDateTime)

### Fournisseur
id (UUID), nom, contact, email, telephone, adresse, pays, createdAt, updatedAt

### Message (Chat)
id (UUID), expediteur (ManyToOne), destinataire (ManyToOne),
contenu (Text), lu (boolean), createdAt

---

## Conventions de code

### Backend (Spring Boot)
- Package principal : ma.ocp.gmao
- Organisation par domaine métier (Domain-Driven Design)
- DTOs séparés des entités avec MapStruct
- Réponses standardisées :
  { success: boolean, message: string, data: T, timestamp: LocalDateTime }
- Pagination avec PageResponse<T> pour tous les GET liste
- GlobalExceptionHandler pour toutes les erreurs
- Validation avec @Valid + annotations Jakarta
- Commentaires en français
- Ne jamais exposer les entités JPA directement dans les réponses

### Frontend (React + TypeScript)
- TypeScript strict mode, pas de any
- Types dans src/types/ pour chaque domaine
- Appels API dans src/api/ séparés par domaine
- Hooks personnalisés avec TanStack Query dans src/hooks/
- État global auth avec Zustand
- Composants fonctionnels uniquement
- Commentaires en français

### Base de données (PostgreSQL)
- Migrations versionnées avec Flyway
- Noms de tables en snake_case
- UUID comme clé primaire (gen_random_uuid())
- Index sur colonnes fréquemment filtrées

---

## Endpoints API principaux

POST   /api/v1/auth/login
POST   /api/v1/auth/logout
POST   /api/v1/auth/refresh
GET    /api/v1/auth/me

GET    /api/v1/interventions?page=0&size=20&statut=EN_COURS
POST   /api/v1/interventions
GET    /api/v1/interventions/{id}
PUT    /api/v1/interventions/{id}
DELETE /api/v1/interventions/{id}
PATCH  /api/v1/interventions/{id}/statut
GET    /api/v1/interventions/calendrier?mois=05&annee=2026
GET    /api/v1/interventions/export/excel
GET    /api/v1/interventions/export/pdf

GET    /api/v1/equipements?page=0&size=20
POST   /api/v1/equipements
GET    /api/v1/equipements/{id}
PUT    /api/v1/equipements/{id}
DELETE /api/v1/equipements/{id}
GET    /api/v1/equipements/scan/{qrCode}
GET    /api/v1/equipements/{id}/historique

GET    /api/v1/pieces?page=0&size=20
POST   /api/v1/pieces
GET    /api/v1/pieces/stock-critique
GET    /api/v1/pieces/export/excel

POST   /api/v1/stock/entree
POST   /api/v1/stock/sortie
GET    /api/v1/stock/historique
GET    /api/v1/stock/alertes

GET    /api/v1/dashboard/kpis
GET    /api/v1/dashboard/graphiques
GET    /api/v1/dashboard/mttr

GET    /api/v1/notifications
PATCH  /api/v1/notifications/{id}/lu

GET    /api/v1/messages/{userId}
POST   /api/v1/messages
WS     /ws/chat
WS     /ws/notifications

---

## Données de test (Flyway V5)

Utilisateurs :
- admin@ocp.ma / Admin123! (ADMIN)
- responsable@ocp.ma / Admin123! (RESPONSABLE)
- ingenieur@ocp.ma / Admin123! (INGENIEUR)
- technicien@ocp.ma / Admin123! (TECHNICIEN)

Equipements (laverie phosphate) :
- Convoyeurs à bande CB-01 à CB-05
- Pompes centrifuges PC-01 à PC-04
- Cribles vibrants CV-01 à CV-03
- Hydrocyclones HC-01 à HC-03
- Filtres presse FP-01 à FP-02
- Agitateurs AG-01 à AG-03

Pièces de rechange :
- Roulements SKF (6205, 6206, 6207, 6208)
- Joints d'étanchéité
- Courroies trapézoïdales
- Filtres hydrauliques
- Garnitures mécaniques
- Tôles de blindage

---

## Sécurité

- JWT avec expiration 24h, refresh token 7 jours
- Spring Security avec filtres par rôle (@PreAuthorize)
- CORS configuré pour http://localhost:5173
- BCrypt pour hashage des mots de passe
- Validation de toutes les entrées côté backend
- Variables sensibles dans application.yml (non committé)

---

## Instructions pour Claude Code

- Toujours lire ce fichier avant de commencer une tâche
- Générer le code complet sans placeholder ni TODO
- Respecter l'architecture Domain-Driven Design
- TypeScript strict côté frontend, pas de any
- Commentaires en français dans tout le code
- Utiliser les DTOs, ne jamais exposer les entités JPA
- Pagination obligatoire sur tous les GET liste
- Swagger UI sur http://localhost:8080/swagger-ui.html
