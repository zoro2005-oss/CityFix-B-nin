# 🔧 Correction SuperAdmin - Voir TOUS les signalements

## ✅ Problème résolu

### ❌ Avant la correction
```javascript
// Route GET /reports - Filtre TOUJOURS confirmed/resolved
WHERE r.status IN ('confirmed', 'resolved')
```

**Résultat** : Le SuperAdmin ne voyait que les signalements confirmés/résolus, pas les "pending" ou "rejected".

---

### ✅ Après la correction
```javascript
// Détection automatique du rôle
if (userRole === 'super_admin') {
  // VOIR TOUS les signalements
  query += ' WHERE 1=1'; // Pas de filtre
} else {
  // Public: VOIR SEULEMENT confirmed/resolved
  query += ' WHERE r.status IN (\'confirmed\', \'resolved\')';
}
```

**Résultat** : 
- ✅ SuperAdmin → Voit TOUS les signalements (pending, confirmed, rejected, etc.)
- ✅ Public → Voit uniquement confirmed/resolved

---

## 📝 Code complet de la route corrigée

```javascript
// ============================================================
// SIGNALEMENTS - Récupérer tous
// ============================================================
app.get('/reports', async (req, res) => {
  try {
    const { city, category, status } = req.query;
    const connection = await pool.getConnection();

    // Vérifier si l'utilisateur est authentifié et son rôle
    let userRole = null;
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (token) {
      try {
        const jwt = require('jsonwebtoken');
        const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-env';
        const decoded = jwt.verify(token, JWT_SECRET);
        userRole = decoded.role;
        console.log('GET /reports - User role:', userRole);
      } catch (err) {
        // Token invalide, on continue en mode public
        console.log('GET /reports - Token invalide, mode public');
      }
    }

    let query = `SELECT r.*, p.full_name as reporter_name
                 FROM reports r
                 LEFT JOIN profiles p ON r.user_id = p.user_id`;
    let params = [];

    // Si SuperAdmin → VOIR TOUS les signalements (aucun filtre de status)
    // Si Public ou autre → VOIR SEULEMENT confirmed et resolved
    if (userRole === 'super_admin') {
      console.log('GET /reports - Mode SuperAdmin: TOUS les signalements');
      query += ' WHERE 1=1'; // Pas de filtre de status
    } else {
      console.log('GET /reports - Mode Public: confirmed/resolved uniquement');
      query += ' WHERE r.status IN (\'confirmed\', \'resolved\')';
    }

    // Ajouter les filtres optionnels (city, category, status)
    if (city || category || status) {
      const conditions = [];

      if (city) {
        conditions.push('r.city = ?');
        params.push(city);
      }
      if (category) {
        conditions.push('r.category = ?');
        params.push(category);
      }
      // Pour le status, on l'applique seulement si explicitement demandé
      if (status) {
        conditions.push('r.status = ?');
        params.push(status);
      }

      if (conditions.length > 0) {
        query += ' AND ' + conditions.join(' AND ');
      }
    }

    query += ' ORDER BY r.created_at DESC';

    console.log('GET /reports - Query:', query);
    console.log('GET /reports - Params:', params);

    const [reports] = await connection.query(query, params);
    await connection.release();

    console.log('GET /reports - Trouvé:', reports.length, 'signalements');

    res.json(reports);

  } catch (error) {
    console.error('Error getting reports:', error);
    res.status(500).json({ error: error.message });
  }
});
```

---

## 🔍 Logs de debug

### Quand un SuperAdmin appelle la route :
```
GET /reports - User role: super_admin
GET /reports - Mode SuperAdmin: TOUS les signalements
GET /reports - Query: SELECT r.*, p.full_name as reporter_name FROM reports r LEFT JOIN profiles p ON r.user_id = p.user_id WHERE 1=1 ORDER BY r.created_at DESC
GET /reports - Params: []
GET /reports - Trouvé: 15 signalements
```

### Quand un utilisateur public appelle la route :
```
GET /reports - Token invalide, mode public
GET /reports - Mode Public: confirmed/resolved uniquement
GET /reports - Query: SELECT r.*, p.full_name as reporter_name FROM reports r LEFT JOIN profiles p ON r.user_id = p.user_id WHERE r.status IN ('confirmed', 'resolved') ORDER BY r.created_at DESC
GET /reports - Params: []
GET /reports - Trouvé: 8 signalements
```

---

## 🧪 Comment tester

### Test 1 : Via le frontend SuperAdmin

1. **Redémarrer le serveur backend** :
```bash
cd server
npm start
```

2. **Se connecter en SuperAdmin** sur `/superadmin`

3. **Aller sur** `/superadmin/signalements`

4. **Vérifier les logs** dans la console du serveur :
```
GET /reports - User role: super_admin
GET /reports - Mode SuperAdmin: TOUS les signalements
GET /reports - Trouvé: X signalements
```

5. **Vérifier l'affichage** :
   - ✅ Signalements "pending" visibles
   - ✅ Signalements "confirmed" visibles
   - ✅ Signalements "rejected" visibles
   - ✅ Signalements "resolved" visibles

---

### Test 2 : Via curl (SuperAdmin)

```bash
# Remplacer TON_TOKEN par le token JWT du SuperAdmin
curl -X GET http://localhost:3001/reports \
  -H "Authorization: Bearer TON_TOKEN" \
  -v
```

**Réponse attendue** : Tableau avec TOUS les signalements (tous statuts)

---

### Test 3 : Via curl (Public - sans token)

```bash
curl -X GET http://localhost:3001/reports -v
```

**Réponse attendue** : Tableau avec uniquement confirmed/resolved

---

## 📊 Comparaison avant/après

### Avant ❌
| Rôle | Signalements visibles |
|------|----------------------|
| SuperAdmin | confirmed, resolved |
| Public | confirmed, resolved |
| Citizen | confirmed, resolved |

**Problème** : SuperAdmin ne voyait PAS les pending/rejected

---

### Après ✅
| Rôle | Signalements visibles |
|------|----------------------|
| **SuperAdmin** | **TOUS** (pending, confirmed, rejected, resolved, etc.) |
| Public | confirmed, resolved |
| Citizen | confirmed, resolved |

**Solution** : SuperAdmin voit MAINTENANT tous les signalements

---

## 🎯 Comment fonctionne la détection de rôle

### Étape 1 : Extraire le token du header
```javascript
const authHeader = req.headers['authorization'];
const token = authHeader && authHeader.split(' ')[1];
// token = "eyJhbGciOiJIUzI1NiIs..."
```

### Étape 2 : Décoder le token JWT
```javascript
const jwt = require('jsonwebtoken');
const decoded = jwt.verify(token, JWT_SECRET);
userRole = decoded.role; // "super_admin", "citizen", etc.
```

### Étape 3 : Adapter la requête SQL
```javascript
if (userRole === 'super_admin') {
  query += ' WHERE 1=1'; // TOUS les signalements
} else {
  query += ' WHERE r.status IN (\'confirmed\', \'resolved\')'; // Public seulement
}
```

---

## ⚠️ Points importants

### 1. La route reste PUBLIQUE
```javascript
app.get('/reports', async (req, res) => {
  // PAS de middleware authenticateToken
  // La route fonctionne avec OU SANS token
});
```

**Pourquoi ?** :
- ✅ Les citoyens peuvent voir les signalements publics
- ✅ Le SuperAdmin voit TOUS les signalements avec son token
- ✅ Les visiteurs non connectés voient les signalements publics

---

### 2. Sécurité maintenue
```javascript
if (token) {
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    userRole = decoded.role;
  } catch (err) {
    // Token invalide → mode public
    console.log('GET /reports - Token invalide, mode public');
  }
}
```

**Si le token est invalide** :
- ❌ Pas d'erreur retournée
- ✅ Retour au mode public (confirmed/resolved uniquement)

---

### 3. Filtres toujours disponibles
```javascript
// Le SuperAdmin peut filtrer par city, category, status
GET /reports?status=pending          // Voir seulement pending
GET /reports?city=Cotonou            // Voir seulement Cotonou
GET /reports?category=road           // Voir seulement routes
GET /reports?status=pending&city=Cotonou  // Combiner les filtres
```

---

## 🔧 Frontend SuperAdmin

### Fichier : `src/pages/superadmin/Signalements.tsx`

```typescript
const loadReports = async () => {
  if (!token) return;
  
  try {
    const response = await fetch("http://localhost:3001/reports", {
      headers: {
        "Authorization": `Bearer ${token}`, // ✅ Token envoyé
      },
    });

    if (response.ok) {
      const data = await response.json();
      setReports(data); // ✅ Reçoit TOUS les signalements
    }
  } catch (error) {
    console.error(error);
  }
};
```

**Le frontend n'a PAS besoin d'être modifié** - il envoie déjà le token correctement.

---

## 📋 Checklist de vérification

- [x] Route `/reports` détecte le rôle de l'utilisateur
- [x] SuperAdmin voit TOUS les signalements (pending, confirmed, rejected, etc.)
- [x] Public voit uniquement confirmed/resolved
- [x] Logs de debug ajoutés pour troubleshooting
- [x] Filtres (city, category, status) toujours fonctionnels
- [x] Gestion d'erreur pour token invalide
- [x] connection.release() appelé correctement
- [x] Tri par created_at DESC

---

## 🎯 Prochaines étapes

1. ✅ **Redémarrer le serveur backend**
2. ✅ **Se connecter en SuperAdmin**
3. ✅ **Aller sur** `/superadmin/signalements`
4. ✅ **Vérifier que tous les signalements apparaissent**
5. ✅ **Vérifier les logs** dans la console du serveur

---

## 💡 Astuce de debug

Si le SuperAdmin ne voit toujours pas tous les signalements :

### 1. Vérifier le token
```javascript
// Dans la console du navigateur (DevTools F12)
const token = localStorage.getItem('admin_token');
console.log('Token:', token);

// Décoder le token pour voir le rôle
const decoded = JSON.parse(atob(token.split('.')[1]));
console.log('Role:', decoded.role); // Doit être "super_admin"
```

### 2. Vérifier les logs du serveur
```bash
# Chercher ces logs dans la console du serveur
GET /reports - User role: super_admin
GET /reports - Mode SuperAdmin: TOUS les signalements
GET /reports - Trouvé: X signalements
```

### 3. Tester avec curl
```bash
curl -X GET http://localhost:3001/reports \
  -H "Authorization: Bearer TON_TOKEN" \
  | jq '.[] | {id, title, status}'
```

---

**Généré le** : 14 avril 2026  
**Status** : ✅ Correction appliquée - SuperAdmin voit TOUS les signalements  
**Impact** : 🎯 Fin du problème de filtrage côté SuperAdmin
