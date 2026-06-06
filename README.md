# GMAO OCP — Laverie de Benguerir

Application web de **Gestion de Maintenance Assistée par Ordinateur (GMAO)** développée pour le Groupe OCP, site de la Laverie de Benguerir (MIG/B/L).

> Projet de fin d'études BTS DAI — Période de stage : 04/05/2026 – 29/05/2026

---

## Aperçu

L'application permet de gérer l'ensemble du cycle de maintenance industrielle :
- Suivi des **interventions** de maintenance (création, planification, validation, clôture)
- Inventaire des **équipements** avec QR codes et historique des pannes
- Gestion du **stock de pièces de rechange** avec alertes de seuil critique
- **Dashboard** avec KPIs temps réel (MTTR, taux de résolution, disponibilité)
- **Notifications** en temps réel via WebSocket
- **Rapports** exportables en PDF et Excel
- **Chat interne** entre les utilisateurs

---

## Stack technique

### Backend
| Technologie | Version |
|-------------|---------|
| Java | 21 (LTS) |
| Spring Boot | 3.2 |
| Spring Security + JWT | 6.x / jjwt 0.12 |
| Spring Data JPA + Hibernate | 6.4 |
| PostgreSQL | 16+ |
| Flyway | 9.x |
| MapStruct | 1.5 |
| iText / OpenPDF | — |
| Apache POI | — |
| WebSocket STOMP + SockJS | — |

### Frontend
| Technologie | Version |
|-------------|---------|
| React | 18 |
| TypeScript | 5 |
| Vite | 5 |
| Tailwind CSS | 3 |
| shadcn/ui | — |
| TanStack Query | v5 |
| TanStack Table | v8 |
| React Router | v6 |
| Recharts | — |
| Zustand | — |
| React Hook Form + Zod | — |
| FullCalendar | — |

---

## Architecture

```
APP_OCP_MAN/
├── backend/                          # Spring Boot 3.2
│   ├── src/main/java/ma/ocp/gmao/
│   │   ├── auth/                     # JWT, filtres, AuthService
│   │   ├── config/                   # Security, CORS, WebSocket, OpenAPI
│   │   ├── common/                   # ApiResponse, PageResponse, BaseEntity
│   │   ├── domain/
│   │   │   ├── dashboard/            # KPIs, graphiques, MTTR
│   │   │   ├── equipement/           # Inventaire, QR code, historique
│   │   │   ├── fournisseur/          # Gestion des fournisseurs
│   │   │   ├── intervention/         # CRUD, statuts, calendrier
│   │   │   ├── message/              # Chat interne
│   │   │   ├── notification/         # Alertes temps réel
│   │   │   ├── rapport/              # Export PDF et Excel
│   │   │   ├── stock/                # Pièces, mouvements, alertes
│   │   │   └── user/                 # Gestion des utilisateurs
│   │   └── websocket/
│   └── src/main/resources/
│       ├── application.yml
│       └── db/migration/             # Flyway V1 → V6
│
└── frontend/                         # React 18 + TypeScript
    └── src/
        ├── api/                      # Appels HTTP par domaine
        ├── components/               # Layout, UI (shadcn)
        ├── hooks/                    # TanStack Query hooks
        ├── pages/                    # 12 pages de l'application
        ├── router/                   # React Router v6
        ├── store/                    # Zustand (auth)
        └── types/                    # Types TypeScript stricts
```

---

## Prérequis

- **Java 21** (JDK)
- **Maven 3.9+**
- **Node.js 20+** et npm
- **PostgreSQL 16+**

---

## Installation et démarrage

### 1. Base de données

```sql
-- Créer la base de données PostgreSQL
CREATE DATABASE gmao_ocp ENCODING 'UTF8';
```

### 2. Configuration backend

Éditer `backend/src/main/resources/application.yml` :

```yaml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/gmao_ocp
    username: postgres
    password: VOTRE_MOT_DE_PASSE
```

### 3. Démarrage du backend

```bash
cd backend
mvn package -DskipTests
java -jar target/gmao-0.0.1-SNAPSHOT.jar
```

Le backend démarre sur **http://localhost:8080**.  
Flyway applique automatiquement les migrations V1 → V6 au premier démarrage.

### 4. Démarrage du frontend

```bash
cd frontend
npm install
npm run dev
```

Le frontend démarre sur **http://localhost:5173**.

---

## Comptes de test

| Email | Mot de passe | Rôle |
|-------|-------------|------|
| `admin@ocp.ma` | `Admin123!` | Administrateur |
| `responsable@ocp.ma` | `Admin123!` | Responsable |
| `ingenieur@ocp.ma` | `Admin123!` | Ingénieur |
| `technicien@ocp.ma` | `Admin123!` | Technicien |

---

## Endpoints API principaux

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | `/api/v1/auth/login` | Connexion |
| GET | `/api/v1/auth/me` | Profil courant |
| GET | `/api/v1/dashboard/kpis` | KPIs temps réel |
| GET | `/api/v1/interventions` | Liste paginée |
| POST | `/api/v1/interventions` | Créer une intervention |
| PATCH | `/api/v1/interventions/{id}/statut` | Changer le statut |
| GET | `/api/v1/equipements` | Inventaire équipements |
| GET | `/api/v1/equipements/scan/{qrCode}` | Scan QR code |
| GET | `/api/v1/pieces` | Stock pièces de rechange |
| POST | `/api/v1/stock/entree` | Entrée en stock |
| POST | `/api/v1/stock/sortie` | Sortie de stock |
| GET | `/api/v1/stock/alertes` | Alertes stock critique |
| GET | `/api/v1/rapports/interventions/pdf` | Export PDF |
| GET | `/api/v1/rapports/interventions/excel` | Export Excel |

Documentation complète : **http://localhost:8080/swagger-ui.html**

---

## Rôles et permissions

| Fonctionnalité | ADMIN | RESPONSABLE | INGENIEUR | TECHNICIEN |
|----------------|-------|-------------|-----------|------------|
| Dashboard complet | ✅ | ✅ | ✅ | ❌ |
| Créer intervention | ✅ | ❌ | ✅ | ❌ |
| Valider statut | ✅ | ✅ | ✅ | ✅ |
| Supprimer intervention | ✅ | ❌ | ❌ | ❌ |
| Gérer équipements | ✅ | lecture | ✅ | lecture |
| Gérer stock pièces | ✅ | lecture | ✅ | sortie seule |
| Gestion utilisateurs | ✅ | ❌ | ❌ | ❌ |
| Rapports PDF/Excel | ✅ | ✅ | ✅ | ❌ |

---

## Fonctionnalités clés

### Mode démo
Si le backend est indisponible, le frontend bascule automatiquement en **mode démo** avec des données fictives OCP. Permet de présenter l'interface sans serveur.

### Migrations Flyway
| Migration | Contenu |
|-----------|---------|
| V1 | Table `utilisateurs` |
| V2 | Table `equipements` |
| V3 | Tables `interventions`, `pieces_interventions` |
| V4 | Tables `pieces_rechange`, `mouvements_stock`, `fournisseurs`, `notifications` |
| V5 | Données initiales (équipements laverie, pièces SKF, utilisateurs) |
| V6 | Table `messages` (chat interne) |

### Équipements de la Laverie de Benguerir
Les données de démonstration incluent les équipements réels :
- Convoyeurs à bande CB-01 à CB-05
- Pompes centrifuges PC-01 à PC-04
- Cribles vibrants CV-01 à CV-03
- Hydrocyclones HC-01 à HC-03
- Filtres presse FP-01 à FP-02
- Agitateurs AG-01 à AG-03

---

## Développement

### Variables d'environnement backend
Les clés sensibles sont dans `application.yml` (non commité en production) :
```yaml
application:
  jwt:
    secret: VOTRE_CLE_JWT_256_BITS
    expiration: 86400000      # 24h
    refresh-expiration: 604800000  # 7 jours
```

### Structure des réponses API
```json
{
  "success": true,
  "message": "Interventions récupérées",
  "data": { ... },
  "timestamp": "2026-06-06T20:00:00"
}
```

### Proxy Vite (développement)
Le fichier `vite.config.ts` proxifie `/api` et `/ws` vers `http://localhost:8080`.

---

## Auteur

**Ahmed** — Stagiaire BTS DAI  
OCP Group — Site Laverie de Benguerir (MIG/B/L)  
Stage : 04/05/2026 – 29/05/2026
