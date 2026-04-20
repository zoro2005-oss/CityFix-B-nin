# 🔧 Diagnostic - Page Mes Signalements Vide

## ✅ Corrections appliquées

### 1. Ajout de logs de debug dans MesSignalements.tsx

**Fichier** : `src/pages/dashboard/MesSignalements.tsx`

```typescript
useEffect(() => {
  const loadMyReports = async () => {
    if (!token) {
      console.warn('MesSignalements: Token manquant');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      console.log('MesSignalements: Chargement avec token:', token.substring(0, 20) + '...');
      
      const userReports = await api.getMyReports(token);
      console.log('MesSignalements: Signalements reçus:', userReports.length, userReports);
      
      setReports(userReports);
    } catch (error: any) {
      console.error('MesSignalements: Erreur chargement:', error);
      console.error('MesSignalements: Message erreur:', error.message);
    } finally {
      setLoading(false);
    }
  };

  loadMyReports();
}, [token]);
```

---

### 2. Ajout de logs dans api.getMyReports

**Fichier** : `src/integrations/api/client.ts`

```typescript
async getMyReports(token: string) {
  console.log('API getMyReports: Appel avec token:', token.substring(0, 20) + '...');
  
  const response = await fetch(`${API_URL}/reports/my-reports`, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  console.log('API getMyReports: Réponse status:', response.status);

  if (!response.ok) {
    const errorText = await response.text();
    console.error('API getMyReports: Erreur:', errorText);
    throw new Error(`Failed to get my reports (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  console.log('API getMyReports: Données reçues:', data.length, 'signalements');
  
  return normalizeReportDates(data);
}
```

---

### 3. Sécurisation de normalizeReportDates

**Fichier** : `src/integrations/api/client.ts`

```typescript
function normalizeReportDates(reports: any[]) {
  // Vérifier que reports est bien un tableau
  if (!Array.isArray(reports)) {
    console.error('normalizeReportDates: attend un tableau, reçu:', typeof reports, reports);
    return [];
  }
  
  return reports.map(report => ({
    ...report,
    createdAt: report.created_at ? new Date(report.created_at).toISOString() : new Date().toISOString(),
    imageUrl: report.image_url,
    audioUrl: report.audio_url,
    votesCount: report.votes_count,
    commentsCount: report.comments_count,
    authorName: report.reporter_name || "Anonyme"
  }));
}
```

---

## 🔍 Comment diagnostiquer le problème

### Étape 1 : Ouvrir la console du navigateur

1. Appuie sur **F12** pour ouvrir les DevTools
2. Va dans l'onglet **Console**
3. Va sur la page `/dashboard` → "Mes Signalements"

---

### Étape 2 : Vérifier les logs

Tu devrais voir ces logs dans l'ordre :

#### ✅ Si tout fonctionne :
```
MesSignalements: Chargement avec token: eyJhbGciOiJIUzI1NiIs...
API getMyReports: Appel avec token: eyJhbGciOiJIUzI1NiIs...
API getMyReports: Réponse status: 200
API getMyReports: Données reçues: 3 signalements
MesSignalements: Signalements reçus: 3 [{...}, {...}, {...}]
```

#### ❌ Si le token est manquant :
```
MesSignalements: Token manquant
```
**Solution** : Vérifier que l'utilisateur est bien connecté
```javascript
localStorage.getItem('citizen_token'); // Doit retourner un token
```

---

#### ❌ Si erreur 401 (Unauthorized) :
```
API getMyReports: Réponse status: 401
API getMyReports: Erreur: Access token required
```
**Solution** : Le token est invalide ou expiré
- Se reconnecter
- Vérifier que le token est bien dans `localStorage.getItem('citizen_token')`

---

#### ❌ Si erreur 403 (Forbidden) :
```
API getMyReports: Réponse status: 403
API getMyReports: Erreur: Invalid or expired token
```
**Solution** : Token expiré ou malformé
- Se reconnecter
- Vérifier le format du token (doit commencer par `eyJ...`)

---

#### ❌ Si erreur 500 (Server Error) :
```
API getMyReports: Réponse status: 500
API getMyReports: Erreur: Internal server error
```
**Solution** : Problème backend
- Vérifier que le serveur tourne : `cd server && npm start`
- Vérifier les logs du serveur

---

#### ❌ Si normalizeReportDates échoue :
```
normalizeReportDates: attend un tableau, reçu: object {error: "..."}
```
**Solution** : Le backend retourne une erreur au lieu d'un tableau
- Vérifier la réponse brute dans l'onglet **Network** des DevTools

---

### Étape 3 : Vérifier dans l'onglet Network

1. Ouvre les DevTools (F12)
2. Va dans l'onglet **Network**
3. Recharge la page `/dashboard`
4. Trouve la requête `GET /reports/my-reports`
5. Clique dessus et vérifie :

#### Headers de la requête :
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```
✅ **Doit contenir le token JWT**

#### Réponse du serveur :
```json
[
  {
    "id": "uuid-123",
    "title": "Mon signalement",
    "description": "Description...",
    "status": "pending",
    "created_at": "2024-04-14T10:30:00.000Z",
    ...
  }
]
```
✅ **Doit être un tableau de signalements**

---

## 🐛 Problèmes courants et solutions

### Problème 1 : Page affiche "Aucun signalement"

**Cause possible** : 
- ✅ L'endpoint retourne un tableau vide `[]`
- ✅ L'utilisateur n'a jamais créé de signalement

**Vérification** :
```javascript
// Dans la console
console.log('Signalements:', reports); // []
```

**Solution** :
1. Créer un signalement sur `/signaler`
2. Vérifier qu'il apparaît dans `/mes-signalements`

---

### Problème 2 : Spinner de chargement infini

**Cause possible** :
- ❌ Le token est null
- ❌ L'endpoint backend n'existe pas
- ❌ Erreur réseau non gérée

**Vérification** :
```javascript
// Dans la console
localStorage.getItem('citizen_token'); // null ?
```

**Solution** :
1. Vérifier les logs dans la console
2. Vérifier que le backend tourne
3. Se reconnecter

---

### Problème 3 : Erreur "Failed to get my reports"

**Cause possible** :
- ❌ Endpoint backend non implémenté
- ❌ Middleware `authenticateToken` échoue
- ❌ Erreur SQL côté backend

**Vérification** :
```bash
# Tester l'endpoint avec curl
curl -X GET http://localhost:3001/reports/my-reports \
  -H "Authorization: Bearer TON_TOKEN"
```

**Solution** :
Vérifier que la route existe dans `server/server.js` :
```javascript
app.get('/reports/my-reports', authenticateToken, async (req, res) => {
  // ...
});
```

---

### Problème 4 : Les signalements "pending" n'apparaissent pas

**Cause possible** :
- ❌ L'endpoint utilise `GET /reports` au lieu de `GET /reports/my-reports`
- ❌ Le backend filtre les statuts

**Vérification** :
```javascript
// Dans la console, vérifier l'endpoint appelé
// Chercher "API getMyReports" dans les logs
```

**Solution** :
Vérifier dans `api/client.ts` :
```typescript
async getMyReports(token: string) {
  const response = await fetch(`${API_URL}/reports/my-reports`, {
    // ✅ Doit être /reports/my-reports, PAS /reports
  });
}
```

---

### Problème 5 : Erreur de formatage de date

**Cause possible** :
- ❌ Le champ `created_at` est null ou undefined
- ❌ Format de date invalide

**Vérification** :
```javascript
// Dans l'onglet Network, vérifier la réponse brute
{
  "created_at": null // ❌ Problème
}
```

**Solution** :
La fonction `normalizeReportDates` gère déjà ce cas :
```typescript
createdAt: report.created_at 
  ? new Date(report.created_at).toISOString() 
  : new Date().toISOString() // Valeur par défaut
```

---

## 🧪 Test complet

### 1. Vérifier l'authentification
```javascript
// Dans la console du navigateur
console.log('Token:', localStorage.getItem('citizen_token'));
// ✅ Doit afficher un token JWT (commence par eyJ...)
```

### 2. Tester l'endpoint manuellement
```javascript
// Dans la console du navigateur
const token = localStorage.getItem('citizen_token');

fetch('http://localhost:3001/reports/my-reports', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
})
.then(res => res.json())
.then(data => console.log('Signalements:', data))
.catch(err => console.error('Erreur:', err));
```

### 3. Vérifier le backend
```bash
# Dans un terminal
cd server
npm start

# Vérifier que le serveur tourne sur http://localhost:3001
```

### 4. Créer un signalement test
1. Aller sur `/signaler`
2. Remplir le formulaire
3. Soumettre
4. Aller sur `/mes-signalements`
5. ✅ Vérifier que le signalement apparaît

---

## 📋 Checklist de vérification

- [ ] Token présent dans `localStorage.getItem('citizen_token')`
- [ ] Serveur backend en cours d'exécution sur port 3001
- [ ] Route `/reports/my-reports` implémentée dans `server/server.js`
- [ ] Middleware `authenticateToken` fonctionne
- [ ] Requête HTTP retourne status 200
- [ ] Réponse est un tableau (pas un objet erreur)
- [ ] Logs console affichent les signalements reçus
- [ ] Page affiche les signalements (pas "Aucun signalement")

---

## 🎯 Prochaines étapes après diagnostic

### Si les logs montrent que les données arrivent mais ne s'affichent pas :
→ Problème dans le rendu JSX de `MesSignalements.tsx`

### Si les logs montrent une erreur 401/403 :
→ Problème d'authentification (token invalide/expiré)

### Si les logs montrent une erreur 500 :
→ Problème backend (vérifier les logs du serveur)

### Si aucun log n'apparaît :
→ Le `useEffect` ne s'exécute pas (vérifier que `token` n'est pas null)

---

**Généré le** : 14 avril 2026  
**Status** : ✅ Logs de debug ajoutés, prêt pour le diagnostic
