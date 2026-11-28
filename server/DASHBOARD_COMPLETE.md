# 🎯 Endpoint Dashboard Municipal - Résumé Complet

## 📋 Ce qui a été créé

### 1. Middleware d'authentification modulaire
**Fichier:** `server/middleware/auth.js`

- `authenticateToken` - Valide le JWT Bearer token
- `authorize(...roles)` - Valide les rôles utilisateur en DB
- `requireMunicipalAdmin` - Raccourci pour `authorize('municipal_admin')`

### 2. Routes du dashboard
**Fichier:** `server/routes/dashboard.js`

3 endpoints sécurisés :
- `GET /dashboard/reports` - Signalements filtrés par ville
- `GET /dashboard/reports/stats` - Statistiques par statut
- `PUT /dashboard/reports/:id/status` - Mettre à jour le statut

### 3. Intégration dans server.js
- Import du `dashboardRouter`
- Enregistrement avec `app.use('/dashboard', dashboardRouter)`

---

## 🔒 Architecture de sécurité

```
┌─────────────────────────────────────────┐
│  CLIENT ENVOIE JWT                       │
│  Authorization: Bearer <token>          │
└─────────────────┬───────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────┐
│  AUTH MIDDLEWARE                         │
│  - Valide signature JWT                 │
│  - Vérifie expiration                   │
│  - Ajoute req.user pour handler         │
└─────────────────┬───────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────┐
│  AUTHORIZE MIDDLEWARE                   │
│  - Query DB pour vérifier rôle          │
│  - Récupère city de user_roles          │
│  - Ajoute req.user.role et req.user.city│
└─────────────────┬───────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────┐
│  HANDLER                                 │
│  - Filtre par req.user.city             │
│  - Retourne données sécurisées          │
└─────────────────────────────────────────┘
```

**Avantages:**
✅ Double authentification (JWT + DB)
✅ Rôle toujours à jour (extrait de DB)
✅ Isolation des données par ville
✅ Impossible de "hacker" le rôle via JWT

---

## 💻 Exemples d'utilisation

### Exemple 1: Récupérer les signalements

```typescript
// Front-end
import { useMunicipalReports } from '@/hooks/useMunicipalReports';

export function MunicipalDashboard() {
  const { reports, loading } = useMunicipalReports();

  if (loading) return <Loader />;

  return (
    <div className="grid grid-cols-3 gap-4">
      {reports.map(report => (
        <Card key={report.id}>
          {report.imageUrl && <img src={report.imageUrl} />}
          <h3>{report.title}</h3>
          <p>{report.description}</p>
          <span className="badge">{report.status}</span>
          <span className="text-sm">{report.city}</span>
        </Card>
      ))}
    </div>
  );
}
```

### Exemple 2: Mettre à jour le statut

```typescript
// Dans le hook useMunicipalReports
const handleStatusChange = async (reportId, newStatus) => {
  try {
    // Appel API avec le nouvel endpoint
    await api.updateDashboardReportStatus(token, reportId, newStatus);
    
    // Refetch les data
    refetch();
    
    toast.success('Statut mis à jour');
  } catch (error) {
    toast.error('Erreur: ' + error.message);
  }
};
```

### Exemple 3: Récupérer les statistiques

```typescript
// Hook customisé
export function useDashboardStats() {
  const { token } = useCitizenAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (!token) return;
    
    api.getDashboardStats(token)
      .then(data => setStats(data.stats))
      .catch(err => console.error(err));
  }, [token]);

  return stats;
}

// Utilisation
export function StatsPanel() {
  const stats = useDashboardStats();

  if (!stats) return <Loader />;

  return (
    <div className="grid grid-cols-2 gap-4">
      <StatCard title="En attente" value={stats.pending} />
      <StatCard title="Validés" value={stats.confirmed} />
      <StatCard title="En cours" value={stats.in_progress} />
      <StatCard title="Résolus" value={stats.resolved} />
    </div>
  );
}
```

---

## 🧪 Tests avec curl

### 1. Récupérer les signalements

```bash
TOKEN="your_jwt_token_here"

curl -X GET http://localhost:5000/dashboard/reports \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"
```

**Réponse attendue:**
```json
{
  "success": true,
  "count": 5,
  "city": "Cotonou",
  "reports": [
    {
      "id": "uuid-123",
      "title": "Nid de poule rue Principale",
      "description": "Grand trou dans la route",
      "category": "infrastructure",
      "status": "confirmed",
      "city": "Cotonou",
      "imageUrl": "s3://...",
      "createdAt": "2025-04-21T10:30:00Z"
    }
  ]
}
```

### 2. Récupérer les stats

```bash
curl -X GET http://localhost:5000/dashboard/reports/stats \
  -H "Authorization: Bearer $TOKEN"
```

**Réponse attendue:**
```json
{
  "success": true,
  "city": "Cotonou",
  "stats": {
    "reported": 2,
    "pending": 3,
    "confirmed": 5,
    "in_progress": 4,
    "resolved": 2,
    "rejected": 1
  },
  "total": 17
}
```

### 3. Mettre à jour le statut

```bash
curl -X PUT "http://localhost:5000/dashboard/reports/uuid-123/status" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status": "in_progress"}'
```

**Réponse attendue:**
```json
{
  "success": true,
  "message": "Statut mis à jour",
  "id": "uuid-123",
  "status": "in_progress"
}
```

---

## 📁 Fichiers et leur rôle

```
server/
├── middleware/
│   └── auth.js                  ← Middlewares JWT + rôle (RÉUTILISABLE)
├── routes/
│   └── dashboard.js             ← Routes du dashboard (modularisé)
├── server.js                    ← MODIFIÉ: import + registration
├── INTEGRATION_GUIDE.md         ← Guide d'intégration détaillé
└── API_EXTENSION.md             ← Extension client API

src/
├── hooks/
│   └── useMunicipalReports.ts   ← EXISTANT: Hook pour le dashboard
└── integrations/api/
    └── client.ts                ← API client (existant)
```

---

## ✅ Checklist d'intégration

- [x] Créer `server/middleware/auth.js`
- [x] Créer `server/routes/dashboard.js`
- [x] Modifier `server/server.js` (import + use)
- [ ] Redémarrer le serveur Node.js
- [ ] Tester avec curl (voir exemples ci-dessus)
- [ ] Vérifier les logs serveur pour les erreurs
- [ ] Tester depuis le frontend avec le hook

---

## 🐛 Résolution de problèmes

### Erreur: "Route d'authentification introuvable"
```
❌ Cannot GET /dashboard/reports
```
**Solution:** Vérifier que vous avez:
1. Importé `dashboardRouter` (ligne 11)
2. Enregistré la route `app.use('/dashboard', dashboardRouter)` (ligne 68)
3. Restarté le serveur

### Erreur: "Token invalide"
```json
{
  "error": "Token invalide ou expiré",
  "code": "INVALID_TOKEN"
}
```
**Solution:**
- Vérifier que JWT_SECRET dans .env est identique
- Vérifier que le token n'est pas expiré
- Vérifier que le format Bearer est correct

### Erreur: "Rôle non autorisé"
```json
{
  "error": "Accès non autorisé",
  "code": "INSUFFICIENT_ROLE",
  "required": "municipal_admin",
  "current": "citizen"
}
```
**Solution:**
- Vérifier que l'utilisateur a le rôle 'municipal_admin'
- Vérifier la table user_roles: `SELECT * FROM user_roles WHERE user_id = 'xxx'`
- Assigner le rôle si nécessaire: `INSERT INTO user_roles SET user_id = 'xxx', role = 'municipal_admin', city = 'Cotonou'`

### Erreur: "Aucun signalement retourné"
```json
{
  "success": true,
  "count": 0,
  "city": "Cotonou",
  "reports": []
}
```
**Solution:**
- Vérifier que les signalements existent: `SELECT COUNT(*) FROM reports WHERE city = 'Cotonou'`
- Vérifier le statut: `SELECT DISTINCT status FROM reports WHERE city = 'Cotonou'`
- Vérifier que les statuts ne sont pas vides ou null
- Vérifier les logs serveur pour le SQL query

---

## 🎁 Bonus: Réutiliser les middlewares

Les middlewares dans `server/middleware/auth.js` sont **réutilisables** pour d'autres routes:

```javascript
import { authenticateToken, authorize, requireMunicipalAdmin, requireSuperAdmin } from './middleware/auth.js';

// Route municipale
app.get('/my-route', authenticateToken, requireMunicipalAdmin, handler);

// Route super admin
app.delete('/users/:id', authenticateToken, requireSuperAdmin, handler);

// Route multi-rôles
app.put('/data', authenticateToken, authorize('municipal_admin', 'super_admin'), handler);
```

---

## 📚 Documentation

- **INTEGRATION_GUIDE.md** - Guide complet avec tous les endpoints
- **API_EXTENSION.md** - Comment ajouter les nouvelles fonctions au client
- **server/middleware/auth.js** - Commentaires détaillés dans le code
- **server/routes/dashboard.js** - Documentation JSDoc complète

---

## ✨ Résumé

✅ **Sécurisé** - Double authentification JWT + DB  
✅ **Modulaire** - Middlewares réutilisables  
✅ **Production-ready** - Gestion d'erreurs complète  
✅ **Bien documenté** - Guides + exemples + code commenté  
✅ **Easy to extend** - Basé sur le pattern Express standard
