# 🚀 Quick Start - Séparation Auth Super Admin

## ⚡ En 5 étapes rapides

### Étape 1: Mettre à jour App.tsx

Ouvre `src/App.tsx` et remplace:

```typescript
// ANCIEN CODE
import { AuthProvider } from "@/hooks/useAuthBackend";

// Dans le return
<AuthProvider>
  {/* ... */}
</AuthProvider>
```

Par:

```typescript
// NOUVEAU CODE
import { CitizenAuthProvider } from "@/hooks/useCitizenAuth";
import { AdminAuthProvider } from "@/hooks/useAdminAuth";
import { SessionConflictDetector } from "@/components/SessionConflictDetector";

// Dans le return
<CitizenAuthProvider>
  <AdminAuthProvider>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <SessionConflictDetector />  {/* Ajoute cette ligne */}
      <BrowserRouter>
        <Routes>
          {/* Tes routes actuelles */}
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </AdminAuthProvider>
</CitizenAuthProvider>
```

---

### Étape 2: Mettre à jour Connexion.tsx

Dans `src/pages/Connexion.tsx`:

```typescript
// Remplacer
import { useAuth } from "@/hooks/useAuthBackend";

// Par
import { useCitizenAuth } from "@/hooks/useCitizenAuth";

// Et dans le composant
const { signIn, signUp } = useCitizenAuth();
```

---

### Étape 3: Mettre à jour Login Super Admin

Dans `src/pages/superadmin/Login.tsx`:

```typescript
// Ajoute en haut
import { useAdminAuth } from "@/hooks/useAdminAuth";

// Dans le composant
const { signIn } = useAdminAuth();

// Dans handleLogin
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  
  const result = await signIn(email, password);
  
  if (result.success) {
    navigate("/superadmin/dashboard");
  } else {
    setError(result.error || "Échec connexion");
  }
};
```

---

### Étape 4: Mettre à jour les routes protégées

Dans `src/App.tsx`, entoure tes routes dashboard:

```typescript
<Routes>
  {/* Routes publiques */}
  <Route path="/" element={<Index />} />
  <Route path="/connexion" element={<Connexion />} />
  
  {/* Routes citoyens protégées */}
  <Route element={<ProtectedRoute />}>
    <Route path="/dashboard" element={<Dashboard />} />
    <Route path="/mes-signalements" element={<MesSignalements />} />
    <Route path="/mon-profil" element={<MonProfil />} />
    <Route path="/parametres" element={<Parametres />} />
  </Route>
  
  {/* Login admin */}
  <Route path="/superadmin" element={<SuperAdminLogin />} />
  
  {/* Routes super admin protégées */}
  <Route element={<SuperAdminRoute />}>
    <Route path="/superadmin/dashboard" element={<SuperAdminDashboard />} />
    <Route path="/superadmin/signalements" element={<SuperAdminSignalements />} />
    <Route path="/superadmin/utilisateurs" element={<SuperAdminUtilisateurs />} />
    <Route path="/superadmin/statistiques" element={<SuperAdminStatistiques />} />
  </Route>
  
  {/* 404 */}
  <Route path="*" element={<NotFound />} />
</Routes>
```

---

### Étape 5: Mettre à jour le backend (optionnel pour l'instant)

Dans `server/server.js`, ajoute le middleware:

```javascript
// Importer au début du fichier
import { authorizeRole } from './middleware/authorizeRole.js';

// Appliquer aux routes
app.post('/reports', 
  authenticateToken,
  authorizeRole('citizen', 'municipal_admin', 'super_admin'),
  createReport
);

app.get('/superadmin/stats',
  authenticateToken,
  authorizeRole('super_admin'),
  getStats
);
```

---

## ✅ Tests rapides

### Test 1: Login citoyen
```
1. Va sur http://localhost:8080/connexion
2. Entre tes identifiants citoyens
3. Clique "Se connecter"
4. Devrait rediriger vers /dashboard
5. localStorage devrait contenir citizenToken
```

### Test 2: Login admin
```
1. Ouvre nouvel onglet
2. Va sur http://localhost:8080/superadmin
3. Entre identifiants admin
4. Clique "Se connecter en tant que Super Admin"
5. Devrait rediriger vers /superadmin/dashboard
6. localStorage devrait contenir adminToken
```

### Test 3: Double session
```
1. Connecté en citoyen (onglet 1)
2. Connecté en admin (onglet 2)
3. Dialog devrait apparaître demandant quelle session garder
```

---

## 🔧 En cas de problème

### Problème: "useCitizenAuth is not defined"
**Solution**: Vérifie que le fichier `src/hooks/useCitizenAuth.tsx` existe

### Problème: "Cannot read property 'signIn' of undefined"
**Solution**: Vérifie que tu as bien enveloppé App avec `<CitizenAuthProvider>`

### Problème: Redirection infinie
**Solution**: 
1. Vide le localStorage
2. Déconnecte-toi complètement
3. Reconnecte-toi

### Problème: Sessions conflict dialog apparaît tout le temps
**Solution**: Choisis une option dans la dialog ou vide localStorage manuellement

---

## 🎯 Checklist finale

- [ ] App.tsx mis à jour avec les 2 providers
- [ ] SessionConflictDetector ajouté
- [ ] Connexion.tsx utilise useCitizenAuth
- [ ] SuperAdmin/Login utilise useAdminAuth
- [ ] Routes protégées configurées
- [ ] Test login citoyen ✅
- [ ] Test login admin ✅
- [ ] Test double session ✅

---

## 📚 Pour aller plus loin

Une fois que ça fonctionne:

1. **Nettoyer l'ancien code**
   - Supprimer `useAuthBackend.tsx` (après avoir migré)
   - Nettoyer tous les imports qui utilisent encore l'ancien hook

2. **Mettre à jour le backend**
   - Ajouter le middleware `authorizeRole` partout
   - Tester toutes les routes API

3. **Améliorer la sécurité**
   - Ajouter HttpOnly cookies
   - Implémenter rate limiting
   - Ajouter refresh tokens

---

## 💡 Astuces

### Debug sessions
```javascript
// Dans la console navigateur
localStorage.getItem('citizenToken')
localStorage.getItem('adminToken')
JSON.parse(localStorage.getItem('citizenUser'))
```

### Forcer déconnexion
```javascript
// Dans la console navigateur
localStorage.clear()
window.location.reload()
```

### Vérifier rôles
```javascript
// Dans useAdminAuth, après connexion
console.log('User role:', user.role);
// Devrait afficher 'super_admin' ou 'municipal_admin'
```

---

## 🎉 C'est tout !

Tu as maintenant **deux systèmes d'authentification totalement indépendants** qui peuvent coexister sur le même navigateur ! 🚀

**Questions ? Problems ?** Consulte:
- `SEPARATION_AUTH_SUPERADMIN_GUIDE.md` - Guide complet
- `IMPLEMENTATION_RECAPITULATIF.md` - Récapitulatif détaillé
