# 🚀 Backend CityFix - PostgreSQL Only

Backend Node.js/Express avec **authentification complète par JWT** + **PostgreSQL**.

Zero Supabase - tout fonctionne avec PostgreSQL local! 🎉

---

## 📋 Installation

### 1. Configure le fichier `.env`

```bash
Copy-Item .env.example .env
```

Édite `.env` (sur Render, renseigne seulement `DATABASE_URL` fournie par la base) :
```env
DATABASE_URL=
DB_HOST=localhost
DB_USER=postgres
DB_PASSWORD=tonMotDePasse  # ← CHANGE ICI
DB_NAME=cityfix_benin
DB_PORT=5432

JWT_SECRET=une-clé-secrète-vraiment-aléatoire  # ← CHANGE ICI
PORT=3001
NODE_ENV=development
```

### 2. Installe les dépendances

```bash
cd server
npm install
```

### 3. Lance le serveur

```bash
# Mode développement (auto-reload)
npm run dev

# Mode production
npm start
```

Résultat:
```
🚀 Backend PostgreSQL is running on http://localhost:3001
📊 PostgreSQL: localhost:5432/cityfix_benin
🔐 Authentication: JWT enabled
```

---

## 🔐 API Endpoints

### Health Check
```
GET http://localhost:3001/health
```

---

### ✅ AUTHENTIFICATION

#### 1. Inscription
```bash
POST http://localhost:3001/auth/signup
Content-Type: application/json

{
  "email": "utilisateur@example.com",
  "password": "MotDePasse123",
  "full_name": "Nom Complet"
}
```

**Réponse réussie:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "uuid",
    "email": "utilisateur@example.com",
    "full_name": "Nom Complet"
  }
}
```

#### 2. Connexion
```bash
POST http://localhost:3001/auth/signin
Content-Type: application/json

{
  "email": "utilisateur@example.com",
  "password": "MotDePasse123"
}
```

**Réponse réussie:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "uuid",
    "email": "utilisateur@example.com",
    "full_name": "Nom Complet"
  }
}
```

---

### 👤 PROFIL UTILISATEUR

#### Récupérer mon profil
```bash
GET http://localhost:3001/users/profile
Authorization: Bearer TOKEN_ICI

# No body needed
```

#### Mettre à jour mon profil
```bash
PUT http://localhost:3001/users/profile
Authorization: Bearer TOKEN_ICI
Content-Type: application/json

{
  "full_name": "Nouveau Nom",
  "phone": "+229 95 12 34 56",
  "city": "Cotonou",
  "avatar_url": "https://..."
}
```

---

### 📝 SIGNALEMENTS

#### Créer un signalement
```bash
POST http://localhost:3001/reports
Authorization: Bearer TOKEN_ICI
Content-Type: application/json

{
  "title": "Route dégradée",
  "description": "La route est en mauvais état",
  "category": "road",
  "address": "Avenue Jean Paul II",
  "city": "Cotonou",
  "latitude": 6.49533,
  "longitude": 2.43833,
  "image_url": "https://..."
}
```

**Catégories valides:**
- `road` - Routes/chaussées
- `lighting` - Éclairage public
- `flood` - Inondation
- `waste` - Déchets
- `traffic` - Trafic
- `water` - Eau
- `electricity` - Électricité
- `infrastructure` - Infrastructure

#### Récupérer tous les signalements
```bash
GET http://localhost:3001/reports
GET http://localhost:3001/reports?city=Cotonou
GET http://localhost:3001/reports?category=road
GET http://localhost:3001/reports?status=reported
GET http://localhost:3001/reports?city=Cotonou&category=road
```

#### Récupérer un signalement par ID
```bash
GET http://localhost:3001/reports/uuid-du-signalement
```

#### Mettre à jour un signalement (propriétaire seulement)
```bash
PUT http://localhost:3001/reports/uuid-du-signalement
Authorization: Bearer TOKEN_ICI
Content-Type: application/json

{
  "title": "Nouveau titre",
  "description": "Nouvelle description",
  "status": "resolved"
}
```

---

### 💬 COMMENTAIRES

#### Ajouter un commentaire
```bash
POST http://localhost:3001/reports/uuid-du-signalement/comments
Authorization: Bearer TOKEN_ICI
Content-Type: application/json

{
  "content": "J'ai vu le problème aussi!"
}
```

#### Récupérer les commentaires d'un signalement
```bash
GET http://localhost:3001/reports/uuid-du-signalement/comments
```

---

### 👍 VOTES

#### Voter pour un signalement
```bash
POST http://localhost:3001/reports/uuid-du-signalement/vote
Authorization: Bearer TOKEN_ICI

# No body needed
```

#### Retirer son vote
```bash
DELETE http://localhost:3001/reports/uuid-du-signalement/vote
Authorization: Bearer TOKEN_ICI

# No body needed
```

---

## 🧪 Tester avec Postman/Insomnia

### 1. Créer un nouveau compte
- **POST** `http://localhost:3001/auth/signup`
- Body JSON:
```json
{
  "email": "test@example.com",
  "password": "Test123!",
  "full_name": "Test User"
}
```
- Copie le **token** retourné

### 2. Utiliser le token pour les requêtes
- Dans **Headers** ajoute:
```
Authorization: Bearer COLLE_TON_TOKEN_ICI
```

### 3. Créer un signalement
- **POST** `http://localhost:3001/reports`
- Ajoute le header Authorization
- Body JSON:
```json
{
  "title": "Trou dans la route",
  "description": "Danger!",
  "category": "road",
  "address": "Rue principale",
  "city": "Cotonou",
  "latitude": 6.49533,
  "longitude": 2.43833
}
```

---

## 📊 Vérifier les données dans PostgreSQL

```sql
-- Tous les utilisateurs
SELECT * FROM users;

-- Tous les signalements
SELECT * FROM reports;

-- Tous les commentaires
SELECT * FROM comments;

-- Tous les votes
SELECT * FROM votes;

-- Signalements avec info utilisateur
SELECT r.title, r.status, p.full_name, r.votes_count, r.comments_count
FROM reports r
LEFT JOIN profiles p ON r.user_id = p.user_id
ORDER BY r.created_at DESC;
```

---

## 🎯 Prochaines étapes

1. ✅ Backend prêt
2. 🔄 Modifier React pour utiliser ce backend
3. 🧪 Tester le flux complet
4. 🚀 Déployer!

---

## 🐛 Dépannage

### Erreur: "Can't connect to PostgreSQL"
```
Vérifie:
- PostgreSQL est en marche
- DB_HOST, DB_USER, DB_PASSWORD dans .env
- DB_NAME=cityfix_benin existe
```

### Erreur: "Invalid token"
```
- Le token a peut-être expiré (7 jours)
- Réinscris-toi ou reconnecte-toi
```

### Erreur: "Unknown database"
```bash
psql -U postgres
postgres=# CREATE DATABASE cityfix_benin;
postgres=# \i cityfix_benin_postgres.sql
```

---

## 📚 Structure des tables

```sql
users          -- Authentification + email
├── id (UUID)
├── email (unique)
├── password_hash (bcrypt)
└── created_at

profiles       -- Infos utilisateur
├── id (UUID)
├── user_id (FK → users)
├── full_name
├── phone
└── city

reports        -- Signalements
├── id (UUID)
├── user_id (FK → users)
├── title
├── category (road, lighting, etc)
├── status (reported, in_progress, resolved)
├── latitude / longitude
└── votes_count, comments_count

comments       -- Commentaires
├── id (UUID)
├── report_id (FK → reports)
├── user_id (FK → users)
└── content

votes          -- Support/Votes
├── id (UUID)
├── report_id (FK → reports)
└── user_id (FK → users)
```

---

## 🔒 Sécurité et sauvegardes

- HTTPS est forcé quand `NODE_ENV=production` ou `ENFORCE_HTTPS=true` (derrière un proxy, utilise `X-Forwarded-Proto`).
- Seules les origines listées dans `ALLOWED_ORIGINS` peuvent appeler l'API.
- `JWT_SECRET` est obligatoire : le serveur refuse de démarrer s'il est absent.
- Les routes d'écriture sont protégées par un honeypot et une limitation de débit en mémoire. Pour plusieurs instances, remplace ce limiteur par Redis.

Sauvegarde manuelle :

```bash
npm run backup
```

Sauvegarde automatique toutes les nuits à 2h (crontab) :

```bash
0 2 * * * cd /chemin/vers/cherias/server && /usr/bin/npm run backup >> backups/backup.log 2>&1
```

Les dumps `cityfix-*.sql.gz` sont écrits dans `backups/` (non versionné) et les plus anciens sont supprimés selon `BACKUP_RETENTION`. Prévoir une copie hors serveur (stockage externe) pour se protéger d'une panne disque.

**Backend prêt! À toi les modifications du React maintenant!** 🚀
