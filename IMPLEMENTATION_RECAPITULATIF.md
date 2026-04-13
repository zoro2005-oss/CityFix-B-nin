# ✅ Implémentation Séparation Auth - Récapitulatif

## 📦 Fichiers créés

### 1. **Hooks d'authentification**

#### `src/hooks/useCitizenAuth.tsx` ✨ NOUVEAU
- **Rôle**: Gestion authentification citoyens/utilisateurs normaux
- **Fonctions**: 
  - `signIn()`, `signUp()`, `signOut()`
  - Stockage dans `citizenToken`, `citizenUser`
- **Usage**: 
  ```typescript
  const { user, signIn, signOut } = useCitizenAuth();
  ```

#### `src/hooks/useAdminAuth.tsx` ✨ NOUVEAU
- **Rôle**: Gestion authentification administrateurs
- **Fonctions**:
  - `signIn()` avec vérification de rôle
  - Stockage dans `adminToken`, `adminUser`, `adminRole`
- **Usage**:
  ```typescript
  const { user, signIn, signOut } = useAdminAuth();
  ```

---

### 2. **Gestion des sessions**

#### `src/lib/storageKeys.ts` ✨ NOUVEAU
- **Rôle**: Constantes pour le stockage localStorage
- **Clés**:
  ```typescript
  CITIZEN_STORAGE = {
    TOKEN: 'citizenToken',
    USER: 'citizenUser'
  }
  
  ADMIN_STORAGE = {
    TOKEN: 'adminToken',
    USER: 'adminUser',
    ROLE: 'adminRole'
  }
  ```

#### `src/utils/sessionManager.ts` ✨ NOUVEAU
- **Rôle**: Utility class pour gérer les sessions
- **Méthodes**:
  - `hasConflictingSessions()` - Détecte sessions multiples
  - `logoutCitizen()` / `logoutAdmin()` - Déconnexion sélective
  - `getActiveSessions()` - Liste toutes les sessions actives

---

### 3. **Composants de protection**

#### `src/components/ProtectedRoute.tsx` ✨ NOUVEAU
- **Rôle**: Protège les routes citoyens
- **Logique**: Redirige vers `/connexion` si non authentifié
- **Usage**:
  ```typescript
  <Route element={<ProtectedRoute />}>
    <Route path="dashboard/*" element={<Dashboard />} />
  </Route>
  ```

#### `src/components/SuperAdminRoute.tsx` ✨ NOUVEAU
- **Rôle**: Protège les routes super admin
- **Logique**: Vérifie rôle `super_admin` + authentification
- **Usage**:
  ```typescript
  <Route element={<SuperAdminRoute />}>
    <Route path="superadmin/dashboard" element={...} />
  </Route>
  ```

#### `src/components\SessionConflictDetector.tsx` ✨ NOUVEAU
- **Rôle**: Détecte et gère les conflits de sessions
- **UI**: Affiche une dialog si 2 sessions actives
- **Options**:
  - Garder session citoyenne
  - Garder session admin
  - Garder les deux (déconseillé)

---

### 4. **Backend Middleware**

#### `server/middleware/authorizeRole.ts` ✨ NOUVEAU
- **Rôle**: Vérifie les rôles côté backend
- **Fonctions**:
  ```javascript
  authorizeRole('citizen')           // Citizens uniquement
  requireAdmin()                     // municipal_admin OU super_admin
  requireSuperAdmin()                // super_admin uniquement
  ```
- **Usage dans routes**:
  ```javascript
  app.post('/reports',
    authenticateToken,
    authorizeRole('citizen'),
    createReport
  );
  
  app.get('/superadmin/stats',
    authenticateToken,
    requireSuperAdmin(),
    getStats
  );
  ```

---

## 🔄 Fichiers à modifier

### 1. **App.tsx**

**AVANT**:
```typescript
import { AuthProvider } from "@/hooks/useAuthBackend";

<AuthProvider>
  {/* App */}
</AuthProvider>
```

**APRÈS**:
```typescript
import { CitizenAuthProvider } from "@/hooks/useCitizenAuth";
import { AdminAuthProvider } from "@/hooks/useAdminAuth";
import { SessionConflictDetector } from "@/components/SessionConflictDetector";

<CitizenAuthProvider>
  <AdminAuthProvider>
    <SessionConflictDetector />
    {/* Le reste de l'app */}
  </AdminAuthProvider>
</CitizenAuthProvider>
```

---

### 2. **Pages de connexion**

#### `src/pages/Connexion.tsx`

**AVANT**:
```typescript
import { useAuth } from "@/hooks/useAuthBackend";

const { signIn } = useAuth();
```

**APRÈS**:
```typescript
import { useCitizenAuth } from "@/hooks/useCitizenAuth";

const { signIn } = useCitizenAuth();
// Login citoyen standard
```

#### `src/pages/superadmin/Login.tsx`

**AVANT**:
```typescript
// Utilise fetch direct + localStorage
localStorage.setItem("authToken", token);
localStorage.setItem("userRole", "super_admin");
```

**APRÈS**:
```typescript
import { useAdminAuth } from "@/hooks/useAdminAuth";

const { signIn } = useAdminAuth();
const result = await signIn(email, password);

if (result.success) {
  navigate("/superadmin/dashboard");
}
```

---

### 3. **Routes dans App.tsx**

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
  </Route>
  
  {/* Login admin */}
  <Route path="/superadmin" element={<SuperAdminLogin />} />
  
  {/* Routes super admin protégées */}
  <Route element={<SuperAdminRoute />}>
    <Route path="/superadmin/dashboard" element={<SuperAdminDashboard />} />
    <Route path="/superadmin/signalements" element={<SuperAdminSignalements />} />
    <Route path="/superadmin/utilisateurs" element={<SuperAdminUtilisateurs />} />
  </Route>
</Routes>
```

---

## 🎯 Comment ça marche

### Scénario 1: Utilisateur normal (citoyen)

```
1. Va sur localhost:8080
2. Clique "Se connecter" → /connexion
3. Entre email/mot de passe
4. useCitizenAuth().signIn() appelé
5. Token stocké dans citizenToken
6. Redirection vers /dashboard
7. Peut naviguer sur tout le site PUBLIC
8. NE PEUT PAS accéder à /superadmin/*
```

**Session**:
```javascript
localStorage = {
  citizenToken: "jwt_abc123",
  citizenUser: "{id, email, full_name}"
}
```

---

### Scénario 2: Super Admin

```
1. Ouvre nouvel onglet
2. Va sur localhost:8080/superadmin
3. Voit le login spécial Super Admin
4. Entre email/mot de passe admin
5. useAdminAuth().signIn() appelé
6. Vérifie rôle super_admin dans DB
7. Token stocké dans adminToken
8. Redirection vers /superadmin/dashboard
9. Peut gérer la plateforme
```

**Session**:
```javascript
localStorage = {
  adminToken: "jwt_xyz789",
  adminUser: "{id, email, role: 'super_admin'}",
  adminRole: "super_admin"
}
```

---

### Scénario 3: Double session (conflit)

```
1. Connecté en tant que citoyen (onglet 1)
   → citizenToken dans localStorage
   
2. Nouvel onglet, va sur /superadmin
3. Se connecte en admin
   → adminToken AJOUTÉ au même localStorage
   
4. SessionConflictDetector détecte 2 sessions
5. Affiche dialog: "Sessions multiples détectées"
6. Utilisateur choisit:
   - Garder citizen (logout admin)
   - Garder admin (logout citizen)
   - Garder les deux (déconseillé)
```

---

## 🔒 Sécurité

### Côté Backend

```javascript
// Route publique
app.get('/reports', getAllReports);

// Route citizen uniquement
app.post('/reports',
  authenticateToken,              // Vérifie JWT
  authorizeRole('citizen'),       // Vérifie rôle
  createReport
);

// Route admin municipal
app.put('/admin/reports/:id/status',
  authenticateToken,
  authorizeRole('municipal_admin', 'super_admin'),
  updateStatus
);

// Route super admin uniquement
app.delete('/admin/users/:id',
  authenticateToken,
  requireSuperAdmin(),
  deleteUser
);
```

### Côté Frontend

```typescript
// Protection des routes
<Route element={<ProtectedRoute />}>  // Citizen auth requis
  <Route path="dashboard/*" />
</Route>

<Route element={<SuperAdminRoute />}>  // Super admin auth requis
  <Route path="superadmin/*" />
</Route>

// Protection dans les composants
function AdminPanel() {
  const { user } = useAdminAuth();
  
  if (user?.role !== 'super_admin') {
    return <Navigate to="/unauthorized" />;
  }
  
  return <div>...</div>;
}
```

---

## 📊 Tableau récapitulatif des différences

| Aspect | Auth Citoyen | Auth Admin |
|--------|--------------|------------|
| **Hook** | `useCitizenAuth()` | `useAdminAuth()` |
| **Storage Key** | `citizenToken` | `adminToken` |
| **User Key** | `citizenUser` | `adminUser` |
| **Rôles** | `citizen` | `super_admin`, `municipal_admin` |
| **Login Page** | `/connexion` | `/superadmin` |
| **Dashboard** | `/dashboard` | `/superadmin/dashboard` |
| **Provider** | `<CitizenAuthProvider>` | `<AdminAuthProvider>` |
| **Protected Route** | `<ProtectedRoute>` | `<SuperAdminRoute>` |

---

## ✅ Avantages de cette architecture

### 1. **Séparation totale**
- ✅ Deux systèmes d'auth indépendants
- ✅ Tokens différents dans localStorage
- ✅ Pas d'interférence entre sessions

### 2. **Flexibilité**
- ✅ Peut être connecté sur les deux interfaces en même temps
- ✅ Navigation fluide selon le contexte
- ✅ Détection automatique des conflits

### 3. **Sécurité renforcée**
- ✅ Vérification des rôles côté backend
- ✅ Protection des routes frontend
- ✅ JWT avec expiration

### 4. **Maintenabilité**
- ✅ Code modulaire et réutilisable
- ✅ Hooks séparés par responsabilité
- ✅ Logique d'auth centralisée

### 5. **Expérience utilisateur**
- ✅ Interface claire selon le rôle
- ✅ Redirections automatiques
- ✅ Notifications appropriées

---

## 🚀 Prochaines étapes

### 1. **Mettre à jour tous les composants**
```bash
# Remplacer dans tout le codebase
useAuth() → useCitizenAuth()
```

### 2. **Tester les scénarios**
- [ ] Login citoyen fonctionne
- [ ] Login admin fonctionne
- [ ] Les deux en même temps
- [ ] Conflits détectés
- [ ] Redirections correctes

### 3. **Mettre à jour le backend**
```javascript
// Importer le middleware
import { authorizeRole, requireSuperAdmin } from './middleware/authorizeRole.js';

// Appliquer aux routes
app.post('/reports', authenticateToken, authorizeRole('citizen'), createReport);
```

### 4. **Nettoyage**
- Supprimer ancien hook `useAuthBackend.tsx`
- Mettre à jour tous les imports
- Tester toutes les routes

---

## 📝 Checklist d'implémentation

### Frontend
- [x] Créer `useCitizenAuth.tsx`
- [x] Créer `useAdminAuth.tsx`
- [x] Créer `storageKeys.ts`
- [x] Créer `sessionManager.ts`
- [x] Créer `ProtectedRoute.tsx`
- [x] Créer `SuperAdminRoute.tsx`
- [x] Créer `SessionConflictDetector.tsx`
- [ ] Mettre à jour `App.tsx` avec les 2 providers
- [ ] Mettre à jour `Connexion.tsx` avec useCitizenAuth
- [ ] Mettre à jour `superadmin/Login.tsx` avec useAdminAuth
- [ ] Remplacer tous les `useAuth()` par `useCitizenAuth()`

### Backend
- [x] Créer `middleware/authorizeRole.ts`
- [ ] Importer middleware dans `server.js`
- [ ] Appliquer `authorizeRole()` aux routes sensibles
- [ ] Tester toutes les routes API

### Tests
- [ ] Login citoyen
- [ ] Login admin
- [ ] Protection routes citizen
- [ ] Protection routes admin
- [ ] Détection conflits
- [ ] Déconnexion

---

## 🎉 Résultat final

Tu auras **deux systèmes d'authentification complètement indépendants** :

1. **Site principal** (`localhost:8080`)
   - Authentification citoyenne
   - Dashboard citoyen
   - Signalements, votes, commentaires

2. **Super Admin** (`localhost:8080/superadmin`)
   - Authentification admin
   - Dashboard admin
   - Gestion utilisateurs, signalements, stats

**Peuvent coexister sur le même navigateur** grâce à des clés de stockage différentes ! 🚀
