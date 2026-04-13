# ✅ CHECKLIST - TESTER SUPER ADMIN

## 📋 AVANT DE COMMENCER

### Prérequis
- [ ] Backend tourne (`http://localhost:3001`)
- [ ] Frontend tourne (`http://localhost:8080`)
- [ ] Base de données MySQL/MariaDB active

---

## 🔧 ÉTAPE 1: CONFIGURATION DB

### 1.1 Exécuter le script SQL
```bash
mysql -u root -p
USE cityfix_benin;
source setup_superadmin.sql;
```

### 1.2 Vérifier que le compte est créé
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

✅ Coche si tu as ce résultat

---

## 🌐 ÉTAPE 2: TESTER LES ROUTES

### 2.1 Route `/superadmin` (Login)
- [ ] Ouvre: `http://localhost:8080/superadmin`
- [ ] Tu vois la page de login
- [ ] Background: **ROUGE/ORANGE** (pas bleu !)
- [ ] Logo: Bouclier rouge
- [ ] Formulaire présent

✅ Coche si tout est bon

### 2.2 Route `/superadmin/` (Redirect)
- [ ] Ouvre: `http://localhost:8080/superadmin/` (avec slash)
- [ ] Redirige automatiquement vers `/superadmin/dashboard`
- [ ] Si connecté → Dashboard
- [ ] Si non connecté → Login

✅ Coche si la redirection marche

---

## 🔐 ÉTAPE 3: CONNEXION

### 3.1 Se connecter
- [ ] Email: `chery@gmail.com`
- [ ] Mot de passe: `admin123`
- [ ] Clique sur "Se connecter"
- [ ] Toast vert "Connexion réussie"
- [ ] Redirigé vers `/superadmin/dashboard`

✅ Coche si connecté

### 3.2 Vérifier le localStorage
Ouvre Console (F12) → Application → Local Storage

Tu dois avoir :
- [ ] `authToken`: une longue chaîne
- [ ] `userRole`: `"super_admin"`
- [ ] `userId`: un UUID

✅ Coche si les 3 sont là

---

## 🎨 ÉTAPE 4: HEADER SUPER ADMIN

### 4.1 Couleur du header
- [ ] Header **ROUGE** (pas bleu !)
- [ ] Gradient: `from-red-700 via-red-600 to-red-800`
- [ ] Texte blanc
- [ ] Icône bouclier visible

✅ Coche si header rouge

### 4.2 Email affiché
- [ ] Email visible en haut à droite
- [ ] Format: `chery@gmail.com` ou `•••••@•••••.com`
- [ ] Bouton oeil pour masquer/afficher
- [ ] Clique sur l'oeil → ça marche

✅ Coche si email affiché

### 4.3 Bouton déconnexion
- [ ] Bouton "Déconnexion" visible
- [ ] Icône sortie
- [ ] Clique dessus
- [ ] Toast "Déconnexion réussie"
- [ ] Redirigé vers `/superadmin`

✅ Coche si déconnexion marche

---

## 📊 ÉTAPE 5: DASHBOARD

### 5.1 Page Dashboard
URL: `http://localhost:8080/superadmin/dashboard`

- [ ] Sidebar verticale à gauche
- [ ] Menu avec items:
  - [ ] Tableau de bord
  - [ ] Signalements
  - [ ] Directeurs (avec badge)
  - [ ] Utilisateurs
  - [ ] Statistiques
  - [ ] Paramètres

✅ Coche si sidebar OK

### 5.2 Statistiques
- [ ] Cartes de stats visibles
- [ ] "Signalements Totaux"
- [ ] "En Attente"
- [ ] "Confirmés"
- [ ] "Rejetés"
- [ ] "Utilisateurs Actifs"
- [ ] "Municipal Admins"
- [ ] "Demandes Directeurs"

✅ Coche si stats visibles

---

## 🗂️ ÉTAPE 6: NAVIGATION

### 6.1 Aller aux Signalements
- [ ] Clique sur "Signalements" dans sidebar
- [ ] URL: `/superadmin/signalements`
- [ ] Header **ROUGE** toujours
- [ ] Liste des signalements visible
- [ ] Filtres par statut
- [ ] Filtres par catégorie

✅ Coche si signalements OK

### 6.2 Voir un détail
- [ ] Clique sur "Voir détails"
- [ ] URL: `/superadmin/signalements/:id`
- [ ] Détails complets du signalement
- [ ] Boutons "Confirmer" et "Rejeter" (si en attente)

✅ Coche si détail OK

### 6.3 Confirmer un signalement
- [ ] Trouve un signalement "En attente"
- [ ] Clique sur "Confirmer"
- [ ] Toast vert "Signalement confirmé"
- [ ] Statut change à "Confirmé"

✅ Coche si confirmation marche

---

## 👥 ÉTAPE 7: UTILISATEURS

### 7.1 Page Utilisateurs
- [ ] Clique sur "Utilisateurs"
- [ ] URL: `/superadmin/utilisateurs`
- [ ] Stats par rôle visibles
- [ ] Cartes cliquables pour filtrer

✅ Coche si page utilisateurs OK

### 7.2 Filtrer par rôle
- [ ] Clique sur "Citoyens" → affiche que citoyens
- [ ] Clique sur "Municipal Admins" → affiche admins
- [ ] Clique sur "Super Admins" → affiche super admins
- [ ] Clique sur "Total" → affiche tout

✅ Coche si filtres marchent

### 7.3 Créer un utilisateur
- [ ] Clique sur "Créer un utilisateur"
- [ ] Modal s'ouvre
- [ ] Remplis le formulaire
- [ ] Clique sur "Créer"
- [ ] Toast vert "Utilisateur créé"
- [ ] Nouvel utilisateur dans la liste

✅ Coche si création marche

---

## 🎯 ÉTAPE 8: DIRECTEURS

### 8.1 Page Directeurs
- [ ] Clique sur "Directeurs"
- [ ] URL: `/superadmin/directeurs`
- [ ] Liste des demandes visible
- [ ] Badge avec nombre de demandes

✅ Coche si page directeurs OK

### 8.2 Approuver une demande
- [ ] Trouve une demande "En attente"
- [ ] Clique sur "Approuver"
- [ ] Toast vert "Demande approuvée"
- [ ] Statut change à "Approuvé"

✅ Coche si approbation marche

---

## 📈 ÉTAPE 9: STATISTIQUES

### 9.1 Page Statistiques
- [ ] Clique sur "Statistiques"
- [ ] URL: `/superadmin/statistiques`
- [ ] 4 cartes de stats
- [ ] Barres de progression
- [ ] Répartition des signalements

✅ Coche si stats OK

---

## ⚙️ ÉTAPE 10: PARAMÈTRES

### 10.1 Page Paramètres
- [ ] Clique sur "Paramètres"
- [ ] URL: `/superadmin/parametres`
- [ ] Sections visibles:
  - [ ] Notifications
  - [ ] Sécurité
  - [ ] Apparence
  - [ ] Données

✅ Coche si paramètres OK

---

## 🔄 ÉTAPE 11: SÉPARATION DES SITES

### 11.1 Site Citoyen (dans un autre onglet)
- [ ] Ouvre: `http://localhost:8080/`
- [ ] Header **BLEU** (pas rouge !)
- [ ] Navigation différente
- [ ] Fonctionnalités limitées

✅ Coche si site citoyen différent

### 11.2 Comparaison
| Élément | Citoyen | Super Admin |
|---------|---------|-------------|
| Couleur header | 🔵 Bleu | 🔴 Rouge |
| URL base | `/` | `/superadmin/` |
| Navigation | Horizontal | Vertical (sidebar) |
| Données | Limitées | Totales |

✅ Coche si différences visibles

---

## 🛡️ ÉTAPE 12: SÉCURITÉ

### 12.1 Accès sans authentification
- [ ] Déconnecte-toi
- [ ] Essaie d'aller à `/superadmin/dashboard`
- [ ] Redirigé vers `/superadmin` (login)
- [ ] Toast rouge "Accès non autorisé"

✅ Coche si protection marche

### 12.2 Accès avec rôle incorrect
- [ ] Connecte-toi avec un compte `citizen`
- [ ] Essaie d'aller à `/superadmin/dashboard`
- [ ] Redirigé vers login
- [ ] Message d'erreur

✅ Coche si rôle vérifié

---

## 📱 ÉTAPE 13: MOBILE

### 13.1 Test responsive
- [ ] Réduis la fenêtre (mode mobile)
- [ ] Menu burger apparaît
- [ ] Clique → Sidebar s'ouvre
- [ ] Overlay sombre apparaît
- [ ] Ferme la sidebar → ça marche

✅ Coche si responsive OK

---

## ✅ RÉSULTATS FINAUX

### Total
- [ ] 13/13 étapes validées → **PARFAIT !** 🎉
- [ ] 10-12/13 → **Presque parfait** 👍
- [ ] < 10/13 → **Vérifie les cases non cochées** ⚠️

### Résumé
- ✅ Configuration DB
- ✅ Routes
- ✅ Connexion
- ✅ Header rouge
- ✅ Dashboard
- ✅ Navigation
- ✅ Signalements
- ✅ Utilisateurs
- ✅ Directeurs
- ✅ Statistiques
- ✅ Paramètres
- ✅ Séparation sites
- ✅ Sécurité
- ✅ Mobile

---

## 🎉 SI TOUT EST VERT

**FÉLICITATIONS !** 🚀

Ton interface Super Admin est :
- ✅ Complète
- ✅ Fonctionnelle
- ✅ Sécurisée
- ✅ Responsive
- ✅ Indépendante du site citoyen

**URL d'accès :** `http://localhost:8080/superadmin`  
**Email :** `chery@gmail.com`  
**Rôle :** `super_admin`

---

## 🔧 EN CAS DE PROBLÈME

### Problème: Header reste bleu
**Solution:** Vide le cache navigateur (Ctrl+Shift+R)

### Problème: Redirection en boucle
**Solution:** Vide localStorage et reconnecte-toi

### Problème: "Non autorisé"
**Solution:** Vérifie que `userRole === "super_admin"` dans localStorage

### Problème: Sidebar ne s'ouvre pas
**Solution:** Vérifie console JavaScript (F12) pour erreurs

---

**BONNE ADMINISTRATION !** 🛡️
