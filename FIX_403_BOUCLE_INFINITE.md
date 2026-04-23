# 🔥 RÉSUMÉ DES 3 FIXES POUR LA BOUCLE 403

Contexte : Page SuperAdmin qui fait des centaines de requêtes qui retournent 403 Forbidden.

---

## ✅ FIX 1: Token non envoyé → Créer `getAuthHeaders()`

**Fichier:** `src/utils/api.ts`

```typescript
export const getAuthHeaders = () => {
  const token = localStorage.getItem('admin_token') || 
                localStorage.getItem('superadmin_token') || 
                localStorage.getItem('token');
  
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
};

export const fetchWithAuth = (url: string, options: RequestInit = {}) => {
  return fetch(url, {
    ...options,
    headers: {
      ...getAuthHeaders(),
      ...options.headers
    }
  });
};
```

**Utilisation:** Remplacer tous les `fetch()` par `fetchWithAuth()` dans les fichiers superadmin.

**Fichiers modifiés:**
- ✅ `src/pages/superadmin/Dashboard.tsx` - loadStats()
- ✅ `src/pages/superadmin/Statistiques.tsx` - loadStats()
- ✅ `src/hooks/useReports.ts` - useReports() et useReportStats()
- ✅ `src/integrations/api/client.ts` - getAdminStats(), getUsers()

---

## ✅ FIX 2: Table `user_roles` vide → Insérer automatiquement au login

**Fichier:** `server/server.js` (route `/auth/signin`)

```javascript
const userRole = userData.role || 'citizen';

// 🔥 SI le rôle est NULL en base, ON INSÈRE LA LIGNE
if (!userData.role && userData.id) {
  try {
    const roleId = uuidv4();
    await connection.query(
      'INSERT IGNORE INTO user_roles (id, user_id, role) VALUES (?, ?, ?)',
      [roleId, userData.id, 'citizen']
    );
    console.log(`✅ Rôle 'citizen' créé pour user ${userData.id}`);
  } catch (err) {
    console.warn(`⚠️ Impossible d'insérer le rôle pour user ${userData.id}:`, err.message);
  }
}
```

**Script SQL manuel** (si besoin): `server/INSERT_SUPERADMIN_ROLES.sql`

```sql
-- Insert super admin par email
INSERT IGNORE INTO user_roles (id, user_id, role, created_at)
SELECT UUID(), u.id, 'super_admin', NOW()
FROM users u
WHERE u.email = 'YOUR_SUPERADMIN_EMAIL@example.com'
AND u.id NOT IN (SELECT user_id FROM user_roles);
```

---

## ✅ FIX 3: Middleware `authorize()` avec logs de debug

**Fichier:** `server/middleware/auth.js`

### Partie 1: `authenticateToken()`

```javascript
// 🔥 NORMALISATION FORCÉE DU TOKEN
req.user = {
  id: decoded.id || decoded.userId || decoded._id,  // Gérer tous les formats
  email: decoded.email,
  role: (decoded.role || "").toLowerCase().trim()   // Normaliser la casse
};

console.log(`✅ Token décodé - req.user = ${JSON.stringify(req.user)}`);

if (!req.user.id) {
  console.error('❌ ID manquant dans token décodé');
  return res.status(403).json({ error: "Token invalide: ID manquant" });
}
```

### Partie 2: `authorize()`

```javascript
console.log(`🔍 DEBUG authorize - Checking user ${req.user.id} for roles [${allowedRoles.join(', ')}]`);

const userRole = (userRoles[0].role || "").toLowerCase().trim();
const normalized = allowedRoles.map(r => r.toLowerCase().trim());

console.log(`🔍 USER_ROLE="${userRole}", ALLOWED=[${normalized.join(', ')}]`);

if (!normalized.includes(userRole)) {
  console.warn(`⚠️ Accès refusé - Rôle "${userRole}" non autorisé`);
  return res.status(403).json({ 
    error: 'Accès non autorisé',
    code: 'INSUFFICIENT_ROLE',
    required: allowedRoles,
    current: userRole
  });
}
```

---

## 🚀 CHECKLIST DE DÉPLOIEMENT

- [ ] Créer/vérifier `src/utils/api.ts` avec `getAuthHeaders()` et `fetchWithAuth()`
- [ ] Modifier `src/pages/superadmin/Dashboard.tsx` pour utiliser `fetchWithAuth()`
- [ ] Modifier `src/pages/superadmin/Statistiques.tsx` pour utiliser `fetchWithAuth()`
- [ ] Modifier `src/hooks/useReports.ts` pour utiliser `fetchWithAuth()`
- [ ] Modifier `src/integrations/api/client.ts` pour ajouter headers Content-Type
- [ ] Ajouter auto-insert de rôle dans `server/server.js` route `/auth/signin`
- [ ] Ajouter logs de debug dans `server/middleware/auth.js` (authenticateToken et authorize)
- [ ] Exécuter le script SQL `server/INSERT_SUPERADMIN_ROLES.sql` si besoin
- [ ] Redémarrer le backend
- [ ] Vider `localStorage.clear()` dans le navigateur
- [ ] Tester login → /admin/stats (vérifier les logs du backend)

---

## 🔍 LOGS À VÉRIFIER

Si tu vois encore 403, regarde les logs du backend :

```
✅ Token décodé - req.user = {"id":1,"email":"admin@example.com","role":"super_admin"}

🔍 DEBUG authorize - Checking user 1 for roles [super_admin]

🔍 USER_ROLE="super_admin", ALLOWED=["super_admin"]

✅ Autorisation accordée
```

Si tu vois une erreur, c'est probablement l'un de ces 3 cas :

| Cas | Log | Cause | Solution |
|-----|-----|-------|----------|
| ❌ Token pourri | `❌ Erreur JWT: ...` | Token mal formé | Vérifier JWT_SECRET |
| ❌ ID manquant | `❌ ID manquant dans token` | Token généré sans ID | Corriger signup |
| ❌ Rôle pas trouvé | `Aucun rôle trouvé` | user_roles vide | Exécuter script SQL |
| ❌ Rôle pas matché | `USER_ROLE="admin"` vs `ALLOWED=["super_admin"]` | Rôle différent en DB | Corriger le nom du rôle |

---
