# 🛡️ SUPER ADMIN - GUIDE COMPLET

## 📋 Vue d'ensemble

Le module **Super Admin** est une interface **complètement séparée** du site citoyen, mais qui utilise la **même base de données**.

---

## 🔐 Architecture

```
┌─────────────────────────────────────────────────────┐
│                    MÊME BASE DE DONNÉES              │
├─────────────────────────────────────────────────────┤
│                                                      │
│  SITE CITOYEN          ││   SITE SUPER ADMIN        │
│  ────────────          ││   ────────────────        │
│  /dashboard            ││   /superadmin/dashboard   │
│  /signaler             ││   /superadmin/signalements│
│  /carte                ││   /superadmin/utilisateurs│
│  /connexion            ││   /superadmin/directeurs  │
│                        ││                            │
│  Header: Bleu          ││   Header: ROUGE           │
│  Navigation: Normale   ││   Navigation: Sidebar     │
│  Accès: Ses données    ││   Accès: TOUTES données   │
└─────────────────────────────────────────────────────┘
```

---

## 🚀 Comment accéder au Super Admin

### Étape 1 : Configurer la base de données

Exécute le fichier SQL fourni :

```bash
# Dans ton terminal MySQL/MariaDB
mysql -u root -p cityfix_benin < setup_superadmin.sql
```

**Compte créé :**
- **Email :** `chery@gmail.com`
- **Mot de passe temporaire :** `admin123`
- **Rôle :** `super_admin`

### Étape 2 : Accéder à l'interface

Ouvre ton navigateur et va sur :

```
http://localhost:8080/superadmin
```

Tu seras automatiquement redirigé vers la page de **Login Super Admin**.

### Étape 3 : Se connecter

Utilise les identifiants :
- Email : `chery@gmail.com`
- Mot de passe : `admin123`

---

## 🎨 Différences entre les 2 interfaces

| Aspect | Site Citoyen | Site Super Admin |
|--------|--------------|------------------|
| **URL de base** | `/` | `/superadmin/` |
| **Couleur thème** | Bleu/Indigo | **ROUGE/Bordeaux** |
| **Header** | Blanc avec logo bleu | **Rouge avec bouclier** |
| **Navigation** | Menu horizontal | **Sidebar verticale** |
| **Accès données** | limitées | **TOUTES les données** |
| **Actions** | Créer signalements | **Gérer TOUS signalements** |

---

## 🔒 Sécurité

### Routes protégées

Toutes les routes `/superadmin/*` vérifient :
1. ✅ Token JWT valide dans `localStorage`
2. ✅ Rôle `super_admin` dans la table `user_roles`
3. ✅ Session active

### Redirection automatique

- Si **non connecté** → `/superadmin` (login)
- Si **déjà connecté** → `/superadmin/dashboard`
- Si **rôle incorrect** → Redirigé vers login

---

## 📁 Fichiers créés

### Composants nouveaux
```
src/components/superadmin/
├── SuperAdminHeader.tsx       # Header ROUGE indépendant
└── (autres composants...)
```

### Pages Super Admin
```
src/pages/superadmin/
├── Login.tsx                  # Page de connexion
├── Dashboard.tsx              # Tableau de bord
├── Signalements.tsx           # Gestion signalements
├── SignalementDetail.tsx      # Détail signalement
├── Directeurs.tsx             # Demandes directeurs
├── DirecteurDetail.tsx        # Détail directeur
├── Utilisateurs.tsx           # Gestion utilisateurs
├── Citoyens.tsx               # Liste citoyens
├── MunicipalAdmins.tsx        # Admins municipaux
├── Statistiques.tsx           # Stats générales
└── Parametres.tsx             # Paramètres
```

### Configuration
```
Racine/
├── setup_superadmin.sql       # Script création compte
├── add_super_admin_role.sql   # Alternative SQL
└── SUPERADMIN_GUIDE.md        # Ce fichier
```

---

## 🎯 Fonctionnalités du Super Admin

### 1. **Tableau de bord** (`/superadmin/dashboard`)
- 📊 Voir toutes les statistiques
- 📈 Signalements par statut
- 👥 Utilisateurs par rôle

### 2. **Gestion des signalements** (`/superadmin/signalements`)
- ✅ Confirmer les signalements
- ❌ Rejeter les signalements
- 👁️ Voir les détails complets
- 🔍 Filtrer par statut/catégorie

### 3. **Gestion des utilisateurs** (`/superadmin/utilisateurs`)
- 👥 Voir tous les utilisateurs
- ➕ Créer de nouveaux utilisateurs
- 🎭 Filtrer par rôle (citoyen, municipal admin, super admin)
- 📊 Statistiques par rôle

### 4. **Demandes Directeurs** (`/superadmin/directeurs`)
- ✅ Approuver les demandes
- ❌ Rejeter les demandes
- 📍 Voir par département/commune

### 5. **Statistiques** (`/superadmin/statistiques`)
- 📈 Graphiques détaillés
- 📊 Répartition des signalements
- 👥 Répartition des utilisateurs

### 6. **Paramètres** (`/superadmin/parametres`)
- 🔔 Notifications
- 🔐 Sécurité (2FA, timeout)
- 🎨 Apparence (thème, langue)
- 💾 Gestion des données

---

## 🔄 Flux de travail typique

### Exemple : Gérer un signalement

1. Le citoyen crée un signalement sur `/signaler`
2. Le signalement apparaît dans `/superadmin/signalements`
3. Le super admin voit le signalement "En attente"
4. Il clique sur "Voir détails"
5. Il vérifie les informations, la localisation GPS
6. Il clique sur "Confirmer" ou "Rejeter"
7. Le statut est mis à jour pour TOUT LE MONDE

---

## ⚠️ Important

### À faire AVANT la première utilisation

1. ✅ Exécuter `setup_superadmin.sql`
2. ✅ Vérifier que le compte est créé dans la DB
3. ✅ Tester la connexion avec `chery@gmail.com`
4. ✅ Changer le mot de passe après la première connexion

### Bonnes pratiques

- 🔒 **Changer le mot de passe** immédiatement
- 👁️ **Vérifier régulièrement** les logs de connexion
- 🗑️ **Supprimer les sessions** expirées
- 📊 **Exporter les données** périodiquement

---

## 🛠️ Dépannage

### Problème : "Je ne peux pas me connecter"

**Solution :**
```sql
-- Vérifie que le compte existe
SELECT * FROM users WHERE email = 'chery@gmail.com';

-- Vérifie le rôle
SELECT * FROM user_roles WHERE user_id = (
    SELECT id FROM users WHERE email = 'chery@gmail.com'
);
```

### Problème : "La page reste blanche"

**Solution :**
1. Ouvre la console (F12)
2. Vérifie les erreurs JavaScript
3. Vérifie que le backend tourne sur `http://localhost:3001`

### Problème : "Redirect en boucle"

**Solution :**
1. Vide le localStorage du navigateur
2. Supprime `authToken`, `userRole`, `userId`
3. Recharge la page `/superadmin`

---

## 📞 Support

Si tu rencontres un problème :

1. Vérifie les logs du backend
2. Consulte la console navigateur (F12)
3. Exécute les requêtes de vérification SQL
4. Redémarre le serveur si nécessaire

---

## 🎉 C'est prêt !

Ton interface Super Admin est maintenant **opérationnelle** et **indépendante** du site citoyen !

**URL d'accès :** `http://localhost:8080/superadmin`

**Identifiants :**
- Email : `chery@gmail.com`
- Mot de passe : `admin123` (à changer !)

Bonne administration ! 🚀
