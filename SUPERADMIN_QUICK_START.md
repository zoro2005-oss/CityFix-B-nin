# 🛡️ SUPER ADMIN - INSTALLATION RAPIDE

## ⚡ En 3 étapes

### 1️⃣ Exécuter le script SQL

```bash
# Ouvre MySQL/MariaDB
mysql -u root -p

# Sélectionne ta base de données
USE cityfix_benin;

# Exécute le script
source setup_superadmin.sql;
```

**OU** copie-colle ce contenu dans phpMyAdmin :

```sql
-- Créer l'utilisateur chery@gmail.com
INSERT INTO users (id, email, password_hash, created_at, updated_at, is_active, email_verified)
VALUES (
    UUID(),
    'chery@gmail.com',
    '$2a$10$gQv53aSgJJi.Rd/Y7FT6.OJBFwg6EmMgmQc8XAahEzUnAoNpCtcV.',
    NOW(),
    NOW(),
    TRUE,
    TRUE
);

-- Ajouter le rôle super_admin
SET @user_id = (SELECT id FROM users WHERE email = 'chery@gmail.com');

INSERT INTO user_roles (id, user_id, role, city, created_at)
VALUES (UUID(), @user_id, 'super_admin', NULL, NOW());
```

---

### 2️⃣ Vérifier que c'est bon

Toujours dans MySQL :

```sql
SELECT u.email, ur.role 
FROM users u 
JOIN user_roles ur ON u.id = ur.user_id 
WHERE u.email = 'chery@gmail.com';
```

**Résultat attendu :**
```
+-------------------+-------------+
| email             | role        |
+-------------------+-------------+
| chery@gmail.com   | super_admin |
+-------------------+-------------+
```

---

### 3️⃣ Se connecter

Ouvre ton navigateur :

```
http://localhost:8080/superadmin
```

**Identifiants :**
- Email : `chery@gmail.com`
- Mot de passe : `admin123`

---

## ✅ C'est tout !

Tu as maintenant :
- ✅ Un header **ROUGE** indépendant pour le Super Admin
- ✅ Une route `/superadmin/` qui mène au login
- ✅ Deux sites séparés mais avec la même DB
- ✅ Accès à TOUTES les données

---

## 🎯 Prochaines étapes

1. **Change ton mot de passe** après la première connexion
2. Teste toutes les fonctionnalités :
   - `/superadmin/dashboard` → Tableau de bord
   - `/superadmin/signalements` → Gérer les signalements
   - `/superadmin/utilisateurs` → Voir/créer des utilisateurs
   - `/superadmin/directeurs` → Approuver/rejeter demandes

---

## 🔧 En cas de problème

### "Page blanche"
→ Vérifie que le backend tourne : `http://localhost:3001`

### "Non autorisé"
→ Vide le localStorage et recharge la page

### "Erreur SQL"
→ Vérifie que tu es connecté à la bonne base de données

---

**Bonne administration !** 🚀
