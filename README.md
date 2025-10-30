# TD1 Recettes – Angular + Node.js + PostgreSQL

Application de gestion de recettes avec un frontend Angular (servi par Nginx), une API Node.js/Express et une base PostgreSQL. Le projet est prêt à être lancé via Docker Compose ou en local.

## Fonctionnalités

- CRUD complet des recettes via l’API REST
- Frontend Angular moderne (standalone components, Signals)
- Filtre par catégorie et recherche textuelle côté frontend
- Données d’exemple injectées au premier démarrage (via `back/init.sql`)

## Architecture du dépôt

```
.
├── docker-compose.yml            # Orchestration Postgres / Backend / Frontend
├── DEPLOYMENT.md                 # Guide de déploiement (Docker Compose)
├── README.md                     # Ce document
├── back/                         # API Node.js + Express
│   ├── Dockerfile
│   ├── index.js                  # Routes CRUD /api/recettes
│   ├── init.sql                  # Schéma + données de démo
│   └── package.json
└── front/                        # Application Angular 20
    ├── Dockerfile                # Build Angular + Nginx unprivileged
    ├── nginx.conf                # Nginx sur port interne 8080
    ├── package.json
    └── src/app/
        ├── components/recette-list/
        ├── models/recette.model.ts
        └── services/recette.service.ts
```

## Démarrage rapide (Docker Compose)

Prérequis: Docker Desktop ou Docker Engine 24+ et Docker Compose v2.

1) Créez un fichier `.env` à la racine (ou copiez `.env.example` et adaptez):

```
POSTGRES_USER=db_user
POSTGRES_PASSWORD=db_password
POSTGRES_DB=db_name
DB_HOST=postgres
DB_PORT=5432

BACKEND_PORT=3001
FRONTEND_PORT=8080

# Optionnel (non consommé par le code Angular actuel qui cible localhost:3001)
BACKEND_API_URL="http://localhost:3001"
```

2) Construisez et lancez:

```cmd
# Build + run
docker compose up -d --build

# Statut
docker compose ps

# Logs
docker compose logs -f
```

Accès:
- Frontend (Angular via Nginx): http://localhost:8080
- API Backend: http://localhost:3001
- PostgreSQL: localhost:5432

Volumes: les données PostgreSQL sont persistées dans le volume `pgdata` (voir `docker-compose.yml`). Pour tout réinitialiser (⚠ destructif): `docker compose down -v` puis rebuild.

## Développement local (sans Docker)

- Base de données:
  - Démarrez PostgreSQL localement
  - Créez la base et exécutez `back/init.sql`

- Backend:
  - `cd back && npm install && npm start`
  - Démarre sur http://localhost:3001

- Frontend:
  - `cd front && npm install && npm start` (Angular CLI -> http://localhost:4200)
  - Le service Angular appelle l’API sur `http://localhost:3001` (hardcodé dans `recette.service.ts`)

## API – Endpoints

Préfixe: `/api/recettes`

- GET `/api/recettes` – Lister toutes les recettes
- GET `/api/recettes/:id` – Détail d’une recette
- POST `/api/recettes` – Créer une recette
- PUT `/api/recettes/:id` – Mettre à jour une recette
- DELETE `/api/recettes/:id` – Supprimer une recette

Exemple de payload (POST/PUT):

```json
{
  "titre": "Tarte aux pommes",
  "description": "Une délicieuse tarte…",
  "ingredients": "pommes, pâte, sucre…",
  "instructions": "1) Préchauffer…",
  "temps_preparation": 20,
  "temps_cuisson": 40,
  "nombre_personnes": 6,
  "difficulte": "facile",
  "categorie": "dessert",
  "image_url": "https://exemple.com/image.jpg"
}
```

Notes:
- Champs requis: `titre`, `ingredients`, `instructions`
- `difficulte`: `facile` | `moyen` | `difficile`
- Le schéma DB limite `image_url` à 500 caractères

## Base de données

- Schéma et données de démo: `back/init.sql`
- Table principale: `recettes` (timestamps `created_at`/`updated_at`, trigger de mise à jour)
- Enum PostgreSQL: `difficulte_type` (`facile`, `moyen`, `difficile`)

## Détails d’implémentation

- Backend: Node 22 + Express 5, `pg` pour PostgreSQL, CORS activé
- Frontend: Angular 20, Nginx unprivileged servant le build (port interne 8080)
- Compose: 3 services (postgres, backend, frontend)

Important concernant l’URL API côté frontend:
- Le service Angular (`front/src/app/services/recette.service.ts`) pointe vers `http://localhost:3001/api/recettes`
- Si vous déployez sur un autre domaine/port, adaptez ce fichier et reconstruisez l’image frontend

## Dépannage

- Le backend ne se connecte pas à la base:
  - Attendez que Postgres soit healthy: `docker compose logs -f postgres`
  - Vérifiez vos variables `.env`

- Le frontend ne voit pas l’API:
  - Testez l’API: http://localhost:3001
  - Vérifiez l’URL hardcodée dans `recette.service.ts`

- Conflit de ports:
  - Ajustez `FRONTEND_PORT` ou `DB_PORT` dans `.env` (gardez `BACKEND_PORT=3001` par défaut)

## Licence / Crédit

Projet pédagogique (TD) – dernière mise à jour: 2025-10-30
