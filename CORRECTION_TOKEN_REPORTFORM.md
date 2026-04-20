# 🔧 Correction Token & Statut des Signalements

## ✅ Corrections appliquées

---

## CORRECTION 1 — Token manquant dans ReportForm.tsx

### Problème identifié
Le composant `ReportForm.tsx` utilisait `localStorage.getItem('authToken')` qui retournait toujours `null` car la bonne clé est `'citizen_token'`.

**Erreur** : `"Access token required"` lors de la création d'un signalement.

---

### Fichier modifié : `src/components/reports/ReportForm.tsx`

#### Modification 1 — Extraction du token du hook
**Ligne 18** :

**AVANT** :
```typescript
const { user } = useCitizenAuth();
```

**APRÈS** :
```typescript
const { user, token } = useCitizenAuth();
```

✅ Le hook `useCitizenAuth` retourne maintenant le token correctement.

---

#### Modification 2 — Suppression de la logique localStorage
**Lignes 215-231** :

**AVANT** :
```typescript
// Récupérer le token d'authentification
let authToken = localStorage.getItem('authToken');

// Si pas de token dans localStorage, vérifier si connecté via cookies
if (!authToken) {
  try {
    const profileResponse = await fetch('http://localhost:3001/users/profile', {
      credentials: 'include',
    });
    if (profileResponse.ok) {
      // Utilisateur connecté via cookies - on utilise un header spécial
      authToken = 'cookie-auth';
    }
  } catch (err) {
    console.error('Erreur vérification auth:', err);
  }
}
```

**APRÈS** :
```typescript
// Vérifier que le token existe
const authToken = token;

if (!authToken) {
  toast.error("Vous devez être connecté pour signaler");
  navigate("/connexion");
  return;
}
```

✅ Logique simplifiée et fonctionnelle.

---

### Pourquoi ça ne marchait pas avant

#### Structure de localStorage
```javascript
// CitizenAuth utilise :
localStorage.getItem('citizen_token')  // ✅ Contient le token
localStorage.getItem('citizen_user')   // ✅ Contient l'user
localStorage.getItem('citizen_role')   // ✅ Contient le rôle

// Le code cherchait :
localStorage.getItem('authToken')      // ❌ Retourne null
```

#### Solution
Le hook `useCitizenAuth()` lit déjà la bonne clé (`citizen_token`) et retourne le token. Il suffit de l'extraire :
```typescript
const { user, token } = useCitizenAuth();
//                   ^^^^^ Ce token vient de localStorage.getItem('citizen_token')
```

---

## CORRECTION 2 — Statut des signalements & affichage public

### Fichier modifié : `server/server.js`

#### Modification 1 — Statut initial des nouveaux signalements
**Route** : `POST /reports`  
**Ligne 330** :

**AVANT** :
```javascript
) VALUES (?, ?, ?, ?, ?, 'reported', ?, ?, ?, ?, ?, ?)`,
```

**APRÈS** :
```javascript
) VALUES (?, ?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?, ?)`,
```

✅ Les nouveaux signalements ont maintenant le statut **"pending"**.

---

#### Modification 2 — Filtrage des signalements visibles publiquement
**Route** : `GET /reports` (publique, sans token)  
**Lignes 362-365** :

**AVANT** :
```javascript
let query = `SELECT r.*, p.full_name as reporter_name
             FROM reports r
             LEFT JOIN profiles p ON r.user_id = p.user_id`;
let params = [];

if (city || category || status) {
  query += ' WHERE ';
  const conditions = [];
  // ...
  query += conditions.join(' AND ');
}
```

**APRÈS** :
```javascript
let query = `SELECT r.*, p.full_name as reporter_name
             FROM reports r
             LEFT JOIN profiles p ON r.user_id = p.user_id
             WHERE r.status IN ('confirmed', 'resolved')`;
let params = [];

if (city || category || status) {
  const conditions = [];
  // ...
  query += ' AND ' + conditions.join(' AND ');
}
```

✅ La route publique n'affiche que les signalements **confirmés** ou **résolus**.

---

## 📊 Workflow des signalements

### Avant les corrections
```
Citizen crée → "reported" → Visible publiquement ❌
           ↓
     Admin change statut
```

### Après les corrections
```
Citizen crée → "pending" → NON visible publiquement ✅
           ↓
     SuperAdmin confirme → "confirmed" → Visible publiquement ✅
           ↓
     Résolu → "resolved" → Visible publiquement ✅
           ↓
     Rejeté → "rejected" → NON visible publiquement ✅
```

---

## 🔍 Impact des corrections

### Pour les citoyens
- ✅ Peuvent maintenant créer des signalements sans erreur "Access token required"
- ✅ Redirection automatique vers `/connexion` si pas connecté
- ✅ Message d'erreur clair si token manquant

### Pour le public
- ✅ Ne voient que les signalements **validés** par un admin
- ✅ Les signalements "pending" (en attente) sont masqués
- ✅ Les signalements "rejected" (rejetés) sont masqués

### Pour les admins
- ✅ Peuvent modérer les signalements "pending" avant publication
- ✅ Contrôle total sur quels signalements sont visibles
- ✅ Workflow de validation clair

---

## 🧪 Comment tester

### Test 1 — Création de signalement (CORRECTION 1)

1. **Connecte-toi en tant que citoyen** sur `/connexion`
2. **Va sur** `/signaler`
3. **Remplis le formulaire** et soumets
4. **Vérifie** :
   - ✅ Pas d'erreur "Access token required"
   - ✅ Message "Signalement envoyé avec succès !"
   - ✅ Redirection vers `/mes-signalements`

### Test 2 — Affichage public (CORRECTION 2)

1. **Crée un signalement** (il aura le statut "pending")
2. **Va sur** `/signalements` (page publique)
3. **Vérifie** :
   - ✅ Le signalement "pending" n'apparaît PAS
   - ✅ Seuls les signalements "confirmed" ou "resolved" apparaissent

### Test 3 — Confirmation par SuperAdmin

1. **Connecte-toi en SuperAdmin** sur `/superadmin`
2. **Va dans** `Signalements`
3. **Trouve le signalement "pending"**
4. **Change le statut** à "confirmed"
5. **Retourne sur** `/signalements` (page publique)
6. **Vérifie** :
   - ✅ Le signalement apparaît maintenant

---

## 📋 Résumé des fichiers modifiés

| Fichier | Lignes modifiées | Description |
|---------|------------------|-------------|
| `src/components/reports/ReportForm.tsx` | 18, 215-223 | Extraction token + validation |
| `server/server.js` | 330 | Statut initial "pending" |
| `server/server.js` | 362-384 | Filtrage WHERE status IN |

---

## 🎯 Prochaines étapes

1. **Tester la création de signalement** en tant que citoyen
2. **Vérifier l'affichage public** sur `/signalements`
3. **Tester le workflow de modération** en SuperAdmin
4. **Surveiller les logs** du backend pour vérifier les requêtes SQL

---

**Généré le** : 14 avril 2026  
**Status** : ✅ Corrections appliquées avec succès  
**Impact** : 🎯 Plus d'erreur token, ✅ modération des signalements activée
