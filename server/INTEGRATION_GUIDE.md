# Guide d'intégration - Endpoint Dashboard Municipal Admin

## 🎯 Vue d'ensemble

Ce guide explique comment intégrer l'endpoint sécurisé `/dashboard/reports` pour l'Admin Municipal.

---

## 📁 Fichiers créés/modifiés

```
server/
├── middleware/
│   └── auth.js              ← Créé : middlewares d'authentification
├── routes/
│   └── dashboard.js         ← Créé : routes du dashboard
└── server.js                ← À MODIFIER : importer et enregistrer les routes
```

---

## 🔧 Étape 1 : Importer les routes dans server.js

À ajouter **après les imports existants** et **avant les définitions de routes** :

```javascript
// ============================================================
// IMPORT DES ROUTES
// ============================================================
import dashboardRouter from './routes/dashboard.js';

// ... autres imports...
```

---

## 📌 Étape 2 : Enregistrer les routes

À ajouter **après le configuration du pool MySQL** et **avant les routes publiques** :

```javascript
// ============================================================
// ENREGISTREMENT DES ROUTES
// ============================================================
app.use('/dashboard', dashboardRouter);

// ============================================================
// ROUTES PUBLIQUES
// ============================================================
```

---

## 📊 Endpoints disponibles

### 1️⃣ Récupérer les signalements

```
GET /dashboard/reports
```

**En-têtes requis:**
```
Authorization: Bearer <token>
```

**Réponse (200):**
```json
{
  "success": true,
  "count": 5,
  "city": "Cotonou",
  "reports": [
    {
      "id": "uuid-xxx",
      "title": "Nid de poule",
      "description": "Rue de la Gare",
      "category": "infrastructure",
      "status": "confirmed",
      "city": "Cotonou",
      "imageUrl": "s3://...",
      "createdAt": "2025-04-21T10:30:00Z",
      "reporterName": "Jean Dupont"
    }
  ]
}
```

**Erreurs:**
- `401` - Pas de token
- `403` - Token invalide ou rôle non autorisé
- `500` - Erreur serveur

---

### 2️⃣ Récupérer les statistiques

```
GET /dashboard/reports/stats
```

**Réponse (200):**
```json
{
  "success": true,
  "city": "Cotonou",
  "stats": {
    "reported": 3,
    "pending": 2,
    "confirmed": 5,
    "in_progress": 4,
    "resolved": 2,
    "rejected": 1
  },
  "total": 17
}
```

---

### 3️⃣ Mettre à jour le statut

```
PUT /dashboard/reports/:id/status
Content-Type: application/json

{
  "status": "in_progress"
}
```

**Statuts valides:** `reported`, `pending`, `confirmed`, `in_progress`, `resolved`, `rejected`

**Réponse (200):**
```json
{
  "success": true,
  "message": "Statut mis à jour",
  "id": "uuid-xxx",
  "status": "in_progress"
}
```

---

## 🔐 Sécurité

### Architecture de sécurité

```
Client envoie JWT
        ↓
authenticateToken (vérifie signature JWT)
        ↓
requireMunicipalAdmin (vérifie rôle dans DB)
        ↓
Handler fait requête SQL filtrée par city
```

### Points clés

✅ **JWT valide requis** - Token doit être non expiré et correctement signé  
✅ **Rôle vérifié en DB** - Plus fiable que le token seul  
✅ **Filtré par city** - L'admin ne voit que sa ville  
✅ **Statuts filtrés** - Pas les signalements rejetés/brouillons  

---

## 🛠️ Exemple d'utilisation frontend

### Avec le hook `useMunicipalReports.ts`

```typescript
// Dans un composant
const { reports, loading, refetch, updateStatus } = useMunicipalReports();

// Récupère automatiquement au mount
useEffect(() => {
  refetch();
}, []);

// Mettre à jour un statut
const handleStatusChange = async (reportId, newStatus) => {
  try {
    await updateStatus(reportId, newStatus);
    refetch(); // Recharger
  } catch (error) {
    toast.error('Erreur mise à jour');
  }
};
```

---

## 🧪 Tests avec curl

### 1️⃣ Récupérer les signalements

```bash
curl -X GET http://localhost:5000/dashboard/reports \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 2️⃣ Récupérer les stats

```bash
curl -X GET http://localhost:5000/dashboard/reports/stats \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 3️⃣ Mettre à jour le statut

```bash
curl -X PUT http://localhost:5000/dashboard/reports/REPORT_ID/status \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{"status": "in_progress"}'
```

---

## 📋 Checklist d'intégration

- [ ] Copier `server/middleware/auth.js`
- [ ] Copier `server/routes/dashboard.js`
- [ ] Modifier `server/server.js` :
  - [ ] Importer `dashboardRouter`
  - [ ] Enregistrer avec `app.use('/dashboard', dashboardRouter)`
- [ ] Restart le serveur
- [ ] Tester les endpoints avec curl ou Postman
- [ ] Vérifier les logs pour les erreurs

---

## 🐛 Dépannage

### Token non reconnu
```
→ Vérifier que JWT_SECRET dans .env correspond au serveur
→ Vérifier que le token n'est pas expiré
```

### Rôle non autorisé
```
→ Vérifier que l'utilisateur a un_rôle 'municipal_admin' dans user_roles
→ Vérifier que user_roles.city est rempli
```

### Aucun signalement retourné
```
→ Vérifier que les signalements existent en DB
→ Vérifier que la ville correspond (case-insensitive)
→ Vérifier que les statuts sont dans la liste
```

### Erreur "Ville non assignée"
```
→ INSERT INTO user_roles SET user_id = '...', role = 'municipal_admin', city = 'Cotonou'
```

---

## 📚 Documentation complète des middlewares

Voir [server/middleware/auth.js](./middleware/auth.js) pour la documentation des middlewares :

- `authenticateToken` - Valide le JWT Bearer token
- `authorize(...roles)` - Valide le rôle utilisateur
- `requireMunicipalAdmin` - Raccourci pour `authorize('municipal_admin')`
- `requireSuperAdmin` - Raccourci pour `authorize('super_admin')`
- `requireCitizen` - Raccourci pour `authorize('citizen')`

---

## 🎁 Bonus : Réutiliser les middlewares

Vous pouvez réutiliser ces middlewares dans d'autres fichiers de routes :

```javascript
import { authenticateToken, authorize, requireMunicipalAdmin } from '../middleware/auth.js';

// Route municipale
router.get('/protected', authenticateToken, requireMunicipalAdmin, handler);

// Route super admin
router.delete('/users/:id', authenticateToken, requireSuperAdmin, handler);

// Route citizen
router.post('/reports', authenticateToken, requireCitizen, handler);

// Rôles multiples
router.get('/data', authenticateToken, authorize('municipal_admin', 'super_admin'), handler);
```

---

## ✅ Résumé

✔️ Endpoint **sécurisé** avec JWT + vérification de rôle  
✔️ **Filtré par city** - Isolation des données par ville  
✔️ **Production-ready** - Gestion d'erreurs complète  
✔️ **Réutilisable** - Middlewares modulaires  
✔️ **Bien documenté** - Tous les codes d'erreur expliqués
