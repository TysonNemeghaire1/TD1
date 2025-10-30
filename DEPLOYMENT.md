# Guide de déploiement – TD1 Recettes (Angular + Node.js + PostgreSQL)

Ce document explique comment déployer l’application en environnement serveur à l’aide de Docker et Docker Compose, en construisant les images directement depuis ce dépôt (aucune image pré-buildée requise).

## 1) Prérequis

- Docker Desktop ou Docker Engine 24+ et Docker Compose v2
- Accès au dépôt (pour `docker-compose.yml`, `back/`, `front/`, `back/init.sql`)
- Ports disponibles sur la machine hôte : 5432 (PostgreSQL), 3001 (API), 8080 (Frontend)

## 2) Configuration des variables d’environnement

À la racine du projet, créez un fichier `.env` (vous pouvez partir de `.env.example` si présent) :

```
# Database
POSTGRES_USER=db_user
POSTGRES_PASSWORD=db_password
POSTGRES_DB=db_name
DB_HOST=postgres
DB_PORT=5432

# Backend
BACKEND_PORT=3001

# Frontend (Nginx dans le conteneur écoute sur 8080)
FRONTEND_PORT=8080

# Optionnel – exposé au conteneur frontend, non consommé par le code actuel
BACKEND_API_URL="http://localhost:3001"
```

Notes importantes :
- Le conteneur backend expose 3001 en interne. Gardez `BACKEND_PORT=3001` pour éviter toute incohérence entre le port d’écoute interne de Node et le mapping du conteneur.
- Le frontend (Nginx) sert l’app sur le port interne 8080. `FRONTEND_PORT` est le port de l’hôte.
- Le code Angular actuel utilise une URL API hardcodée (`http://localhost:3001`) dans `front/src/app/services/recette.service.ts`. La variable `BACKEND_API_URL` est fournie à titre de future amélioration (non lue par le code actuel).

## 3) Démarrage de l’application (build + run)

Sous Windows (cmd.exe), exécutez :

```bat
# Construire et démarrer en arrière-plan
docker compose up -d --build

# Voir l’état des services
docker compose ps

# Logs en continu
docker compose logs -f
```

Accès :
- Frontend (Angular via Nginx) : http://localhost:8080
- API Backend : http://localhost:3001
- PostgreSQL : localhost:5432

## 4) Persistance des données

Le volume nommé `pgdata` persiste les données PostgreSQL :
- Déclaré dans `docker-compose.yml`
- Conservé après `docker compose down`
- Supprimé seulement avec `docker compose down -v` (⚠ supprime toutes les données)

## 5) Mise à jour / redéploiement

```bat
# Récupérer les dernières modifications (si Git)
# git pull

# Reconstruire puis redémarrer
docker compose up -d --build
```

Si vous avez modifié les variables de ports, adaptez `BACKEND_PORT`/`FRONTEND_PORT` dans `.env` puis relancez la commande ci-dessus.

## 6) Sauvegarde et restauration de la base

Sauvegarde (dump) :
```bat
docker compose exec -T postgres pg_dump -U %POSTGRES_USER% %POSTGRES_DB% > backup.sql
```

Restauration :
```bat
TYPE backup.sql | docker compose exec -T postgres psql -U %POSTGRES_USER% -d %POSTGRES_DB%
```

## 7) Dépannage

- La base n’est pas prête / le backend ne se connecte pas
  - Le service `postgres` a un healthcheck. Consultez ses logs : `docker compose logs -f postgres`
  - Vérifiez `POSTGRES_*` dans `.env`

- Le frontend ne voit pas l’API
  - Vérifiez que l’API répond sur http://localhost:3001
  - Dans ce projet, l’URL est codée en dur côté Angular (`recette.service.ts`). Si vous déployez derrière un nom de domaine ou un port différent, adaptez ce fichier et reconstruisez le frontend.

- Conflit de ports
  - Changez `FRONTEND_PORT` ou `DB_PORT` dans `.env` (et conservez `BACKEND_PORT=3001` sauf si vous modifiez également la config interne du conteneur/serveur)
  - Redémarrez avec `docker compose up -d --build`

- Réinitialiser totalement (⚠ destructif)
  - `docker compose down -v` puis `docker compose up -d --build`

## 8) Référence des services (extrait docker-compose.yml)

- `postgres` : image postgres:13-alpine, ports `${DB_PORT}:5432`, volume `pgdata`, exécute `back/init.sql` au premier démarrage
- `backend` : build `./back`, ports `${BACKEND_PORT}:3001`, variables `DB_*` et `POSTGRES_*`
- `frontend` : build `./front`, ports `${FRONTEND_PORT}:8080`, sert le build Angular via Nginx

---

Dernière mise à jour : 2025-10-30
