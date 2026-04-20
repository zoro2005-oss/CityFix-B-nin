# 🔧 Diagnostic Erreur 403 - GET /admin/stats

## ✅ Corrections appliquées

### 1. Future Flags React Router v6
**Fichier** : `src/App.tsx`

```typescript
<BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
```

✅ **Warnings supprimés**

---

### 2. Gestion améliorée du token dans Dashboard.tsx

**Modifications apportées** :

#### a) Vérification du token dans `useEffect`
```typescript
useEffect(() => {
  // Si pas de token après le chargement, rediriger vers login
  if (!loading && !token) {
    console.warn("SuperAdminDashboard: Aucun token trouvé, redirection vers login");
    navigate("/superadmin/login");
    return;
  }

  if (!loading && token) {
    console.log("SuperAdminDashboard: Token trouvé, chargement des données");
    loadStats(token);
    loadChartData(token);
  }
}, [token, loading, navigate]);
```

#### b) Validation dans `loadStats()`
```typescript
const loadStats = async (token: string) => {
  try {
    // Vérifier que le token existe
    if (!token) {
      console.error("Token admin manquant");
      navigate("/superadmin/login");
      return;
    }

    console.log("Chargement des stats avec token:", token.substring(0, 20) + "...");
    
    const response = await fetch("http://localhost:3001/admin/stats", {
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    console.log("Réponse /admin/stats:", response.status, response.statusText);

    if (response.ok) {
      const data = await response.json();
      setStats(data);
    } else if (response.status === 403) {
      console.error("403 Forbidden - Token invalide ou rôle insuffisant");
      toast.error("Accès refusé. Veuillez vous reconnecter.");
      navigate("/superadmin/login");
    } else {
      toast.error("Impossible de charger les statistiques");
    }
  } catch (error) {
    console.error("Erreur chargement stats:", error);
    toast.error("Erreur de connexion au serveur");
  }
};
```

---

## 🔍 Comment diagnostiquer l'erreur 403

### Étape 1 : Vérifier le token dans localStorage

Ouvre la console du navigateur (F12) et exécute :

```javascript
// Vérifier les clés SuperAdmin
console.log("admin_token:", localStorage.getItem("admin_token"));
console.log("admin_user:", localStorage.getItem("admin_user"));
console.log("admin_role:", localStorage.getItem("admin_role"));

// Vérifier les clés Citizen (ne doivent PAS être utilisées)
console.log("citizen_token:", localStorage.getItem("citizen_token"));
console.log("citizen_role:", localStorage.getItem("citizen_role"));
```

**Résultat attendu** :
- `admin_token` : Une longue chaîne (JWT)
- `admin_role` : `"super_admin"`
- `citizen_token` : `null` (ou une valeur différente)

---

### Étape 2 : Vérifier le token envoyé dans la requête

1. Ouvre les **DevTools** (F12)
2. Va dans l'onglet **Network**
3. Recharge la page `/superadmin/dashboard`
4. Trouve la requête `GET /admin/stats`
5. Clique dessus et vérifie :

**Headers de la requête** :
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Content-Type: application/json
```

**Si le header Authorization est manquant ou incorrect** → Problème frontend  
**Si le header est correct mais 403** → Problème backend

---

### Étape 3 : Vérifier le décodage du token côté backend

Le backend doit décoder le JWT et vérifier que `role === "super_admin"`.

**Test manuel avec curl** :

```bash
# Remplace TON_TOKEN par la valeur de localStorage.getItem("admin_token")
curl -X GET http://localhost:3001/admin/stats \
  -H "Authorization: Bearer TON_TOKEN" \
  -H "Content-Type: application/json" \
  -v
```

**Réponses possibles** :
- `200 OK` → Le token est valide, le problème est ailleurs
- `401 Unauthorized` → Token invalide ou expiré
- `403 Forbidden` → Token valide mais rôle != "super_admin"

---

## 🐛 Causes possibles de l'erreur 403

### Cause 1 : Rôle incorrect dans le token
Le token JWT contient un rôle différent de `"super_admin"`.

**Solution** : Vérifier dans le backend que le rôle est bien défini lors de la connexion.

---

### Cause 2 : Middleware de vérification trop strict
Le middleware backend vérifie peut-être une condition supplémentaire.

**Vérifier dans le backend** :
```typescript
// Exemple de middleware backend
export const authorizeSuperAdmin = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: "Token manquant" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // VÉRIFIER ICI : decoded.role === "super_admin" ?
    if (decoded.role !== "super_admin") {
      return res.status(403).json({ error: "Accès refusé" });
    }
    
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: "Token invalide" });
  }
};
```

---

### Cause 3 : Token Citizen au lieu de Admin
Le frontend envoie peut-être le mauvais token.

**Vérification** : Dans `useSuperAdminAuth.tsx`, le hook lit bien :
```typescript
const [token, setToken] = useState<string | null>(() =>
  localStorage.getItem(KEYS.TOKEN) // KEYS.TOKEN = "admin_token"
);
```

✅ **C'est correct** dans ton code.

---

### Cause 4 : Endpoint backend inexistant ou mal protégé
Vérifier que l'endpoint existe dans le backend :

```typescript
// Dans server/server.js ou équivalent
app.get("/admin/stats", authorizeSuperAdmin, async (req, res) => {
  try {
    // Logique pour récupérer les stats
    const stats = {
      totalReports: 100,
      pendingReports: 10,
      confirmedReports: 75,
      rejectedReports: 15,
      totalUsers: 250,
      municipalAdmins: 5,
      directorRequests: 8,
    };
    
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: "Erreur serveur" });
  }
});
```

---

## 📊 Logs à surveiller

Après les modifications, ces logs apparaîtront dans la console :

### Connexion réussie
```
SuperAdminDashboard: Token trouvé, chargement des données
Chargement des stats avec token: eyJhbGciOiJIUzI1NiIs...
Réponse /admin/stats: 200 OK
```

### Token manquant
```
SuperAdminDashboard: Aucun token trouvé, redirection vers login
```

### Erreur 403
```
Chargement des stats avec token: eyJhbGciOiJIUzI1NiIs...
Réponse /admin/stats: 403 Forbidden
403 Forbidden - Token invalide ou rôle insuffisant
```

---

## 🎯 Prochaines étapes

1. **Redémarre le serveur backend** : `cd server && npm start`
2. **Connecte-toi en SuperAdmin** sur `/superadmin`
3. **Ouvre la console** (F12) et surveille les logs
4. **Vérifie l'onglet Network** pour voir la requête `/admin/stats`
5. **Partage les logs** si l'erreur persiste

---

## 📝 Résumé des fichiers modifiés

| Fichier | Modification |
|---------|-------------|
| `src/App.tsx` | Ajout future flags React Router v6 |
| `src/pages/superadmin/Dashboard.tsx` | Validation token + gestion 403 + logs |

---

**Généré le** : 14 avril 2026  
**Status** : ✅ Corrections appliquées
