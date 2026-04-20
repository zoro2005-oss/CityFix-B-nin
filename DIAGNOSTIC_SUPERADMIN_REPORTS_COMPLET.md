# 🔍 Diagnostic Complet - SuperAdmin ne voit pas tous les signalements

## 🎯 Cause probable identifiée

Le problème vient très probablement du **rôle dans le token JWT**. Le backend vérifie :
```javascript
if (userRole === 'super_admin') {
  // VOIR TOUS les signalements
}
```

Si le token contient un rôle différent (ex: `"admin"` au lieu de `"super_admin"`"), la condition échoue.

---

## 🔍 Diagnostic étape par étape

### Étape 1 : Vérifier le token dans localStorage

Ouvre la console du navigateur (F12) et exécute :

```javascript
// Vérifier le token SuperAdmin
const token = localStorage.getItem('admin_token');
console.log('Token:', token);

// Décoder le token pour voir le rôle
if (token) {
  const decoded = JSON.parse(atob(token.split('.')[1]));
  console.log('Token décodé:', decoded);
  console.log('Rôle dans le token:', decoded.role);
}
```

**Résultat attendu** :
```javascript
{
  id: "uuid-123",
  email: "superadmin@cityfix.bj",
  role: "super_admin",  // ⚠️ DOIT être exactement "super_admin"
  iat: 1234567890,
  exp: 1234567890
}
```

**Si le rôle est différent** :
- ❌ `role: "admin"` → Échec (doit être "super_admin")
- ❌ `role: "citizen"` → Échec
- ❌ `role: undefined` → Échec

---

### Étape 2 : Vérifier les logs du serveur backend

Quand le SuperAdmin charge la page `/superadmin/signalements`, tu devrais voir dans la console du serveur :

#### ✅ Si ça fonctionne :
```
GET /reports - User role: super_admin
GET /reports - Mode SuperAdmin: TOUS les signalements
GET /reports - Query: SELECT r.*, p.full_name as reporter_name FROM reports r LEFT JOIN profiles p ON r.user_id = p.user_id WHERE 1=1 ORDER BY r.created_at DESC
GET /reports - Params: []
GET /reports - Trouvé: 15 signalements
```

#### ❌ Si le token est invalide :
```
GET /reports - Token invalide, mode public
GET /reports - Mode Public: confirmed/resolved uniquement
GET /reports - Trouvé: 8 signalements
```

#### ❌ Si le rôle est incorrect :
```
GET /reports - User role: admin  // ⚠️ Pas "super_admin"
GET /reports - Mode Public: confirmed/resolved uniquement
GET /reports - Trouvé: 8 signalements
```

---

### Étape 3 : Tester avec curl

```bash
# Remplace TON_TOKEN par le token de localStorage
curl -X GET http://localhost:3001/reports \
  -H "Authorization: Bearer TON_TOKEN" \
  -v
```

**Dans la réponse, vérifie** :
- ✅ Status: 200 OK
- ✅ Retourne TOUS les signalements (pas seulement confirmed/resolved)

---

## 🐛 Causes possibles et solutions

### Cause 1 : Rôle incorrect dans le token JWT

**Symptôme** :
```javascript
// Dans la console du navigateur
const decoded = JSON.parse(atob(token.split('.')[1]));
console.log(decoded.role); // "admin" au lieu de "super_admin"
```

**Solution** : Vérifier la connexion SuperAdmin dans le backend

Dans `server/server.js`, route `/auth/signin` :
```javascript
// Vérifier que le rôle est bien défini
const [roles] = await connection.query(
  'SELECT role FROM user_roles WHERE user_id = ? LIMIT 1',
  [user.id]
);

const userRole = roles[0]?.role;
console.log('Rôle utilisateur:', userRole); // Doit être "super_admin"

const token = jwt.sign(
  { 
    id: user.id, 
    email: user.email, 
    role: userRole  // ⚠️ Vérifier que userRole = "super_admin"
  },
  JWT_SECRET,
  { expiresIn: '7d' }
);
```

---

### Cause 2 : Token Citizen au lieu de Admin

**Symptôme** :
```javascript
// Le frontend envoie le mauvais token
localStorage.getItem('admin_token'); // null
localStorage.getItem('citizen_token'); // existe
```

**Solution** : Vérifier que le frontend utilise `useSuperAdminAuth()`

Dans `src/pages/superadmin/Signalements.tsx` :
```typescript
const { token } = useSuperAdminAuth(); // ✅ Correct
// PAS: const { token } = useCitizenAuth();
```

---

### Cause 3 : Token expiré

**Symptôme** :
```
GET /reports - Token invalide, mode public
```

**Solution** : Se reconnecter

1. Aller sur `/superadmin`
2. Se reconnecter avec les identifiants SuperAdmin
3. Vérifier à nouveau le rôle dans le token

---

### Cause 4 : JWT_SECRET différent entre création et vérification

**Symptôme** :
```
GET /reports - Token invalide, mode public
```

**Vérification** :
```javascript
// Dans server.js, vérifier que JWT_SECRET est le même
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-env';

// Lors de la création du token
const token = jwt.sign({ ... }, JWT_SECRET, { expiresIn: '7d' });

// Lors de la vérification
const decoded = jwt.verify(token, JWT_SECRET);
```

**Solution** : Définir `JWT_SECRET` dans `.env`
```env
JWT_SECRET=ma-cle-secrete-tres-longue-et-complexe
```

---

### Cause 5 : Problème de base de données

**Symptôme** :
```
GET /reports - User role: super_admin
GET /reports - Mode SuperAdmin: TOUS les signalements
GET /reports - Trouvé: 0 signalements
```

**Vérification** :
```sql
-- Vérifier les signalements en base
SELECT id, title, status, created_at 
FROM reports 
ORDER BY created_at DESC 
LIMIT 10;
```

**Solution** : Créer des signalements test
```sql
INSERT INTO reports (id, user_id, title, description, category, status, city, address, latitude, longitude)
VALUES 
  (UUID(), 'user-id-1', 'Test pending', 'Description', 'road', 'pending', 'Cotonou', 'Test', 6.3703, 2.3912),
  (UUID(), 'user-id-1', 'Test confirmed', 'Description', 'road', 'confirmed', 'Cotonou', 'Test', 6.3703, 2.3912),
  (UUID(), 'user-id-1', 'Test rejected', 'Description', 'road', 'rejected', 'Cotonou', 'Test', 6.3703, 2.3912);
```

---

## 🔧 Correction complète

### Backend : Route GET /reports (déjà corrigée)

```javascript
app.get('/reports', async (req, res) => {
  try {
    const { city, category, status } = req.query;
    const connection = await pool.getConnection();

    // 1. Extraire et vérifier le token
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
        console.log('GET /reports - Token invalide, mode public');
      }
    }

    // 2. Construire la requête
    let query = `SELECT r.*, p.full_name as reporter_name
                 FROM reports r
                 LEFT JOIN profiles p ON r.user_id = p.user_id`;
    let params = [];

    // 3. Appliquer le filtre selon le rôle
    if (userRole === 'super_admin') {
      console.log('GET /reports - Mode SuperAdmin: TOUS les signalements');
      query += ' WHERE 1=1'; // TOUS les statuts
    } else {
      console.log('GET /reports - Mode Public: confirmed/resolved uniquement');
      query += ' WHERE r.status IN (\'confirmed\', \'resolved\')';
    }

    // 4. Ajouter les filtres optionnels
    if (city || category || status) {
      const conditions = [];
      if (city) { conditions.push('r.city = ?'); params.push(city); }
      if (category) { conditions.push('r.category = ?'); params.push(category); }
      if (status) { conditions.push('r.status = ?'); params.push(status); }
      
      if (conditions.length > 0) {
        query += ' AND ' + conditions.join(' AND ');
      }
    }

    query += ' ORDER BY r.created_at DESC';

    // 5. Exécuter la requête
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

### Frontend : Vérification du token

Ajoute ce code temporaire dans `src/pages/superadmin/Signalements.tsx` :

```typescript
useEffect(() => {
  if (token) {
    // DEBUG: Vérifier le token
    try {
      const decoded = JSON.parse(atob(token.split('.')[1]));
      console.log('🔍 SuperAdmin Token décodé:', decoded);
      console.log('🔍 Rôle:', decoded.role);
      
      if (decoded.role !== 'super_admin') {
        console.error('❌ ERREUR: Le rôle n\'est pas "super_admin"!');
        toast.error(`Rôle incorrect: ${decoded.role} (attendu: super_admin)`);
      } else {
        console.log('✅ Token valide, rôle: super_admin');
      }
    } catch (err) {
      console.error('❌ Token invalide:', err);
    }
  }
}, [token]);
```

---

## 📋 Checklist de diagnostic

- [ ] **Token existe** : `localStorage.getItem('admin_token')` retourne une valeur
- [ ] **Token valide** : Peut être décodé avec `atob(token.split('.')[1])`
- [ ] **Rôle correct** : `decoded.role === 'super_admin'`
- [ ] **Token envoyé** : Header `Authorization: Bearer <token>` dans la requête
- [ ] **Backend reçoit le token** : Log `GET /reports - User role: super_admin`
- [ ] **Mode SuperAdmin activé** : Log `GET /reports - Mode SuperAdmin: TOUS les signalements`
- [ ] **Données retournées** : Log `GET /reports - Trouvé: X signalements`
- [ ] **Frontend reçoit les données** : `console.log(data)` dans `loadReports()`

---

## 🧪 Test complet

### 1. Vérifier le rôle en base de données
```sql
SELECT u.id, u.email, ur.role
FROM users u
LEFT JOIN user_roles ur ON u.id = ur.user_id
WHERE u.email = 'superadmin@cityfix.bj';
```

**Résultat attendu** :
```
id  | email                  | role
----|------------------------|-------------
123 | superadmin@cityfix.bj  | super_admin
```

### 2. Se reconnecter
```bash
# Supprimer l'ancien token
localStorage.removeItem('admin_token');

# Se reconnecter via /superadmin
```

### 3. Vérifier le nouveau token
```javascript
const token = localStorage.getItem('admin_token');
const decoded = JSON.parse(atob(token.split('.')[1]));
console.log('Rôle:', decoded.role); // Doit être "super_admin"
```

### 4. Tester l'endpoint
```bash
curl -X GET http://localhost:3001/reports \
  -H "Authorization: Bearer TON_TOKEN" \
  | jq '.[] | {id, title, status}'
```

**Résultat attendu** : TOUS les signalements (pending, confirmed, rejected, resolved)

---

## 💡 Solution rapide si rien ne fonctionne

Créer une route dédiée uniquement au SuperAdmin :

```javascript
// Route protégée, uniquement pour SuperAdmin
app.get('/admin/all-reports', authenticateToken, async (req, res) => {
  try {
    // Vérifier que c'est un SuperAdmin
    if (req.user.role !== 'super_admin') {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }

    const connection = await pool.getConnection();
    
    // TOUS les signalements, sans exception
    const [reports] = await connection.query(
      `SELECT r.*, p.full_name as reporter_name
       FROM reports r
       LEFT JOIN profiles p ON r.user_id = p.user_id
       ORDER BY r.created_at DESC`
    );

    await connection.release();

    res.json(reports);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

Puis dans le frontend :
```typescript
// Remplacer dans loadReports()
const response = await fetch("http://localhost:3001/admin/all-reports", {
  headers: {
    "Authorization": `Bearer ${token}`,
  },
});
```

---

**Généré le** : 14 avril 2026  
**Status** : 🔍 Diagnostic complet fourni  
**Prochaine étape** : Vérifier le rôle dans le token JWT
