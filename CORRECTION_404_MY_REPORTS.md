# 🔧 Correction Erreur 404 - GET /reports/my-reports

## ✅ Problème résolu

### ❌ Erreur avant correction
```
GET http://localhost:3001/reports/my-reports → 404
{"error":"Signalement non trouvé"}
```

### 🎯 Cause du problème
La route `/reports/my-reports` était placée **APRÈS** la route `/reports/:id`.

Express a interpreté "my-reports" comme un **ID de signalement** et appelait la route `/reports/:id`, qui retournait 404 car aucun signalement n'a cet ID.

---

## ✅ Solution appliquée

### Avant (❌ Ordre incorrect)
```javascript
// Ligne 403
app.get('/reports/:id', async (req, res) => {
  // "my-reports" est interprété comme :id
});

// Ligne 433 - JAMAIS ATTEINT pour /reports/my-reports
app.get('/reports/my-reports', authenticateToken, async (req, res) => {
  // Cette route n'est jamais appelée !
});
```

### Après (✅ Ordre correct)
```javascript
// Ligne 405 - Route SPÉCIFIQUE en premier
app.get('/reports/my-reports', authenticateToken, async (req, res) => {
  // ✅ Appelée pour /reports/my-reports
});

// Ligne 437 - Route GÉNÉRIQUE en second
app.get('/reports/:id', async (req, res) => {
  // ✅ Appelée uniquement pour /reports/uuid-123
});
```

---

## 📝 Code complet de la route

```javascript
// ============================================================
// SIGNALEMENTS - Mes signalements (utilisateur connecté)
// Retourne TOUS les statuts pour le citoyen connecté
// IMPORTANT: Cette route DOIT être avant /reports/:id
// ============================================================
app.get('/reports/my-reports', authenticateToken, async (req, res) => {
  try {
    console.log('GET /reports/my-reports - User ID:', req.user.id);
    
    const connection = await pool.getConnection();

    // Récupérer tous les signalements de l'utilisateur connecté
    // sans filtrage de statut (inclut pending, rejected, etc.)
    const [reports] = await connection.query(
      `SELECT r.*, p.full_name as reporter_name
       FROM reports r
       LEFT JOIN profiles p ON r.user_id = p.user_id
       WHERE r.user_id = ?
       ORDER BY r.created_at DESC`,
      [req.user.id]
    );

    await connection.release();

    console.log('GET /reports/my-reports - Trouvé:', reports.length, 'signalements');

    res.json(reports);

  } catch (error) {
    console.error('Error getting my reports:', error);
    res.status(500).json({ error: error.message });
  }
});
```

---

## 🔍 Logs de debug

### Quand la route fonctionne :
```
GET /reports/my-reports - User ID: abc-123-def
GET /reports/my-reports - Trouvé: 3 signalements
```

### Si erreur d'authentification :
```
// Aucune log n'apparaît (middleware authenticateToken bloque avant)
```

### Si erreur SQL :
```
Error getting my reports: Error: ER_NO_SUCH_TABLE: Table 'reports' doesn't exist
```

---

## 🧪 Comment tester

### Test 1 : Via le frontend
1. Redémarrer le serveur backend
2. Se connecter en citoyen
3. Aller sur `/mes-signalements`
4. Ouvrir la console du navigateur
5. Vérifier les logs

### Test 2 : Via curl
```bash
# Remplacer TON_TOKEN par le token JWT
curl -X GET http://localhost:3001/reports/my-reports \
  -H "Authorization: Bearer TON_TOKEN"
```

### Test 3 : Via Postman/Insomnia
```
GET http://localhost:3001/reports/my-reports
Headers:
  Authorization: Bearer TON_TOKEN
```

---

## 📋 Structure des routes (ordre important)

```javascript
// ✅ ORDRE CORRECT DANS server.js

// 1. Routes spécifiques (SANS paramètre)
app.get('/reports', async (req, res) => {
  // Liste publique (confirmed, resolved uniquement)
});

app.get('/reports/my-reports', authenticateToken, async (req, res) => {
  // Signalements de l'utilisateur connecté
});

// 2. Routes avec paramètres (EN DERNIER)
app.get('/reports/:id', async (req, res) => {
  // Un signalement par ID
});

app.get('/reports/:report_id/comments', async (req, res) => {
  // Commentaires d'un signalement
});
```

---

## ⚠️ Règles importantes pour Express

### Règle 1 : Routes spécifiques AVANT routes avec paramètres
```javascript
// ✅ CORRECT
app.get('/users/me', ...);      // Spécifique
app.get('/users/:id', ...);     // Paramètre

// ❌ INCORRECT
app.get('/users/:id', ...);     // "me" sera interprété comme :id
app.get('/users/me', ...);      // Jamais atteint
```

### Règle 2 : Utiliser des préfixes différents si possible
```javascript
// ✅ Alternative : préfixe différent
app.get('/my/reports', ...);        // Préfixe /my
app.get('/reports/:id', ...);       // Préfixe /reports
```

### Règle 3 : Middleware d'auth sur les routes protégées
```javascript
// ✅ Auth nécessaire
app.get('/reports/my-reports', authenticateToken, async (req, res) => {
  // req.user.id disponible
});

// ❌ Pas d'auth
app.get('/reports/my-reports', async (req, res) => {
  // req.user est undefined !
});
```

---

## 🎯 Vérification après correction

### 1. Vérifier l'ordre dans server.js
```bash
# Chercher les routes /reports
grep -n "app.get('/reports/" server/server.js
```

**Résultat attendu** :
```
405: app.get('/reports/my-reports', ...)  ← AVANT
437: app.get('/reports/:id', ...)         ← APRÈS
```

### 2. Redémarrer le serveur
```bash
# Arrêter le serveur (Ctrl+C)
cd server
npm start
```

### 3. Tester l'endpoint
```bash
curl -X GET http://localhost:3001/reports/my-reports \
  -H "Authorization: Bearer TON_TOKEN" \
  -v
```

**Réponse attendue** :
```json
[
  {
    "id": "uuid-123",
    "title": "Mon signalement",
    "status": "pending",
    "created_at": "2024-04-14T10:30:00.000Z",
    ...
  }
]
```

---

## 📊 Résumé des modifications

| Fichier | Ligne | Modification |
|---------|-------|-------------|
| `server/server.js` | 405 | Route `/reports/my-reports` déplacée AVANT `/reports/:id` |
| `server/server.js` | 407 | Ajout `console.log` pour debug |
| `server/server.js` | 424 | Ajout `console.log` pour résultat |

---

## 🔧 Prochaines étapes

1. ✅ **Redémarrer le serveur backend**
2. ✅ **Tester l'endpoint** avec curl ou le frontend
3. ✅ **Vérifier les logs** dans la console du serveur
4. ✅ **Confirmer que la page `/mes-signalements` affiche les données**

---

## 💡 Astuce pour éviter ce problème

Toujours organiser les routes Express dans cet ordre :

```javascript
// 1. Routes statiques (pas de paramètres)
app.get('/users/profile', ...);
app.get('/users/settings', ...);

// 2. Routes avec paramètres spécifiques
app.get('/users/:id', ...);
app.get('/users/:id/posts', ...);

// 3. Routes génériques (en dernier)
app.get('/users/:id/*', ...);
```

---

**Généré le** : 14 avril 2026  
**Status** : ✅ Correction appliquée - Route déplacée au bon endroit  
**Impact** : 🎯 Fin de l'erreur 404 sur `/reports/my-reports`
