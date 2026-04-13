# 🚀 Guide Rapide - Utilisation des Deux Interfaces

**Urban Benin 229 (CityFix)** dispose désormais de **DEUX interfaces séparées**.

---

## 📍 Interface 1 : Site Citoyen

### Pour qui ?
- ✅ Citoyens lambda
- ✅ Municipal admins (pour voir leurs signalements)
- ❌ Super admins (interdit)

### URL
```
http://localhost:8080/
```

### Fonctionnalités
- 📝 Créer des signalements
- 🗺️ Voir la carte interactive
- 👍 Voter pour des signalements
- 💬 Commenter
- 📊 Dashboard personnel (MES signalements)

### Se connecter
1. Aller sur `http://localhost:8080/connexion`
2. Onglet "Se connecter" ou "S'inscrire"
3. Email + mot de passe
4. Redirection vers `/` (accueil)

### Compte de test
```
Email: citizen@test.com
Password: password
```

---

## 🔵 Interface 2 : Espace Super Admin

### Pour qui ?
- ✅ Super admins uniquement
- ❌ Citoyens (interdit)
- ❌ Municipal admins (interdit)

### URL
```
http://localhost:8080/superadmin
ou
http://localhost:8080/super_admin
```

### Fonctionnalités
- 📈 Tableau de bord complet (TOUTES les stats)
- 👥 Gestion des utilisateurs (citoyens + admins)
- 📋 Gestion des signalements (tous)
- 🏛️ Gestion des directeurs municipaux
- ⚙️ Paramètres de la plateforme
- 📊 Statistiques avancées

### Se connecter
1. Aller sur `http://localhost:8080/superadmin`
2. Email + mot de passe
3. Redirection vers `/superadmin/dashboard`

### Compte de test
```
Email: admin@cityfix.bj
Password: admin123
```

---

## ⚠️ Erreurs courantes

### ❌ "Ce compte administrateur doit se connecter via l'espace admin"
**Cause** : Vous essayez de vous connecter avec un compte super_admin sur le site citoyen.

**Solution** : Allez sur `/superadmin` au lieu de `/connexion`.

---

### ❌ "Accès refusé. Ce compte n'est pas un super administrateur"
**Cause** : Vous essayez de vous connecter sur l'espace admin avec un compte citizen.

**Solution** : Utilisez le site normal `/connexion`.

---

### ❌ Page blanche après connexion
**Cause** : Conflit entre les deux sessions.

**Solution** :
1. Ouvrir Console DevTools (F12)
2. Application → Local Storage
3. Tout supprimer
4. Recharger la page

---

## 🔄 Puis-je être connecté sur les deux en même temps ?

**OUI !** C'est possible et sans conflit.

- **Onglet 1** : `http://localhost:8080/` → citizen@test.com
- **Onglet 2** : `http://localhost:8080/superadmin` → admin@cityfix.bj

Chaque interface utilise ses propres clés localStorage :
- Citizen : `citizen_token`, `citizen_user`, `citizen_role`
- Admin : `admin_token`, `admin_user`, `admin_role`

---

## 📱 Mobile

Les deux interfaces sont **responsive** :
- Site citizen : BottomNav (navigation mobile)
- Espace admin : Sidebar rétractable

---

## 🎨 Différences visuelles

| Aspect | Site Citizen | Espace Admin |
|--------|-------------|--------------|
| Couleur principale | Orange (chaleur, citoyenneté) | Bleu (confiance, autorité) |
| Navigation | BottomNav (mobile) + Header | Sidebar latérale |
| Dashboard | Personnel (mes signalements) | Global (toutes stats) |
| Complexité | Simple, épuré | Complet, détaillé |

---

## 🛠️ Développement

### Ajouter une nouvelle fonctionnalité citizen
1. Utiliser `useCitizenAuth` pour l'authentification
2. Tester avec compte `citizen@test.com`
3. Vérifier responsive mobile

### Ajouter une nouvelle fonctionnalité admin
1. Utiliser `useSuperAdminAuth` pour l'authentification
2. Protéger avec `SuperAdminProtectedRoute`
3. Tester avec compte `admin@cityfix.bj`

---

## 📞 Besoin d'aide ?

Consultez :
- `ARCHITECTURE_SEPARATION.md` → Architecture détaillée
- `STRUCTURE_DETAILLEE_PROJET_ACTUALISEE.md` → Structure complète du projet

---

**Dernière mise à jour** : Mars 2026
