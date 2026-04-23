# ⚡ QUICK START - Intégration Catégorie Admin Municipal

## 📋 Résumé des Modifications

Vous avez intégré la **catégorie** et la **ville** du dashboard Admin Municipal. Voici ce qui a été modifié :

---

## 🔄 Fichiers Modifiés

### 1️⃣ `server/server.js` - Route POST `/auth/signin`
✅ **Modifiée** : Requête SQL optimisée avec JOINs
- Récupère `city` depuis `user_roles.city`
- Récupère `category` depuis `director_requests.category` (status='approved')
- Inclut dans la réponse JSON

**À faire :** Aucune action, déjà modifié

---

### 2️⃣ `src/hooks/useCitizenAuth.tsx` - Interface CitizenUser
✅ **Modifiée** : Interface TypeScript mise à jour
- `city?: string;`
- `category?: string;`

**À faire :** Aucune action, déjà modifié

---

### 3️⃣ `src/components/dashboard/DashboardSidebar.tsx` - Affichage Sidebar
✅ **Modifiée** : Nouvelle section pour admin municipal
- Affiche Zone (badge bleu)
- Affiche Catégorie (badge violet)
- Affiche Statut (badge vert)

**À faire :** Aucune action, déjà modifié

---

### 4️⃣ `server/routes/dashboard.js` - Route GET `/dashboard/reports`
✅ **Modifiée** : Filtrage par city ET category
- Récupère `adminCategory` depuis `director_requests`
- Filtre les reports `WHERE city = ? AND category = ?` (si category existe)

**À faire :** Aucune action, déjà modifié

---

## ✅ Vérification Finale

### Étape 1 : Vérifier la base de données
```sql
-- Vérifier qu'un admin municipal existe
SELECT u.id, u.email, p.full_name, ur.city, dr.category
FROM users u
LEFT JOIN profiles p ON u.id = p.user_id
LEFT JOIN user_roles ur ON u.id = ur.user_id
LEFT JOIN director_requests dr ON u.id = dr.user_id AND dr.status = 'approved'
WHERE u.email = 'admin@example.com';
```

**Attendu :**
| id | email | full_name | city | category |
|---|---|---|---|---|
| abc-123 | admin@example.com | Houessou Maruis | Savalou | waste |

---

### Étape 2 : Tester le login
1. Aller sur `/connexion`
2. Se connecter avec email et password d'un admin municipal
3. Vérifier dans `localStorage` :
   ```javascript
   console.log(JSON.parse(localStorage.getItem('citizen_user')));
   // Doit afficher: { id, email, role, city, category }
   ```

---

### Étape 3 : Vérifier la sidebar
1. Après login, aller sur `/dashboard`
2. Vérifier que la sidebar affiche :
   - 📍 Zone : [nom de la ville]
   - 💼 Catégorie : [nom traduit de la catégorie]
   - ✓ Statut : Admin Municipal

**Rendu:**
```
╔════════════════════════╗
║   Dashboard           ║
╠════════════════════════╣
║ 📍 Zone               ║
║   [Savalou]           ║ ← badge bleu
║                        ║
║ 💼 Catégorie          ║
║   [Déchets]           ║ ← badge violet
║                        ║
║ ✓ Statut              ║
║   [Admin Municipal]    ║ ← badge vert
╠════════════════════════╣
║ Vue d'ensemble        ║
║ Signalements          ║
║ Mon Profil            ║
║ Paramètres            ║
╠════════════════════════╣
║ Déconnexion           ║
╚════════════════════════╝
```

---

### Étape 4 : Vérifier le filtrage
1. Aller sur l'onglet "Signalements"
2. Vérifier que seuls les signalements de la **même ville** s'affichent
3. Vérifier que seuls les signalements de la **même catégorie** s'affichent

Exemple : Si admin = Savalou + Waste
- ✅ Affiche : signalement "Tas de déchets" à Savalou
- ❌ N'affiche pas : signalement "Route dégradée" à Savalou
- ❌ N'affiche pas : signalement "Tas de déchets" à Porto-Novo

---

### Étape 5 : Appels API
```bash
# Test API signin
curl -X POST http://localhost:3001/auth/signin \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"password123"}'

# Réponse attendue:
# {
#   "success": true,
#   "role": "municipal_admin",
#   "token": "...",
#   "user": {
#     "id": "...",
#     "email": "admin@example.com",
#     "role": "municipal_admin",
#     "city": "Savalou",
#     "category": "waste"
#   }
# }

# Test API dashboard reports
curl http://localhost:3001/dashboard/reports \
  -H "Authorization: Bearer <token>"

# Réponse attendue:
# {
#   "success": true,
#   "count": 15,
#   "city": "Savalou",
#   "category": "waste",
#   "reports": [...]
# }
```

---

## 🎨 Mapping des Catégories

| Code | Label Français |
|------|---|
| waste | Déchets |
| road | Routes dégradées |
| lighting | Lampadaires cassés |
| flood | Inondations |
| traffic | Feux de signalisation |
| water | Problèmes d'eau |
| electricity | Électricité |
| infrastructure | Infrastructures |

---

## 🚀 Déploiement

### Backend
```bash
cd server
npm install
npm run dev  # ou node server.js
```

### Frontend
```bash
npm run dev  # ou bun dev
```

---

## 🔍 Problèmes Courants

### ❌ `user.city` ou `user.category` est undefined

**Cause:** L'admin n'a pas activé la ville ou la catégorie au login

**Solution:**
1. Vérifier la base de données : `SELECT * FROM user_roles WHERE user_id = ?`
2. Vérifier `director_requests` : `SELECT * FROM director_requests WHERE user_id = ? AND status = 'approved'`
3. Relancer le login

---

### ❌ Les signalements ne s'affichent pas

**Cause:** Pas de signalements de cette ville/catégorie

**Solution:**
1. Créer des signalements de test pour sa ville
2. S'assurer qu'ils ont le statut `'confirmed'` ou `'in_progress'`
3. Vérifier que `reports.city` = `admin.city`
4. Vérifier que `reports.category` = `admin.category`

---

### ❌ Badge Catégorie vide

**Cause:** `user.category` est null

**Solution:**
1. Cet admin n'a pas de director_request approuvée
2. C'est normal, il peut continuer sans catégorie (filtre optionnel)
3. Le badge ne s'affichera que si `user.category` existe

---

## 📞 Support

**Questions ?** Consultez :
- `MODIFICATIONS_ADMIN_MUNICIPAL_CATEGORY.md` - Documentation complète
- `FICHIER_COMPLET_*.tsx` / `*.js` - Fichiers sources

---

## ✨ Résumé des Changements

| Fichier | Changement | Impact |
|---------|-----------|--------|
| `server/server.js` | Requête `/auth/signin` optimisée | Init city + category |
| `useCitizenAuth.tsx` | Interface CitizenUser mise à jour | TypeScript type safety |
| `DashboardSidebar.tsx` | Nouvelle section Info Admin | Affichage sidebar |
| `routes/dashboard.js` | Filtre par category ajouté | Filtrage reports |

---

**✅ Status:** Intégration Complètement

Vous pouvez maintenant lancer le projet et tester ! 🎉
