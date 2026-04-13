# 🏗️ Architecture - Séparation des Interfaces Citoyen & Super Admin

**Date**: Mars 2026  
**Version**: 2.0.0

---

## 📋 Vue d'ensemble

Ce projet utilise désormais **DEUX interfaces frontend complètement séparées** qui partagent la **MÊME base de données MySQL** et le **MÊME backend API**.

```
┌─────────────────────────────────────────────────────────┐
│           MÊME BASE DE DONNÉES MySQL                    │
│        (cityfix_benin - même serveur port 3306)         │
│                                                         │
│  Tables: users, profiles, user_roles, reports,          │
│          comments, votes                                │
└────────────────────┬────────────────────────────────────┘
                     │
                     │ (même API http://localhost:3001)
                     │
        ┌────────────┴────────────┐
        │                         │
        ▼                         ▼
┌──────────────────┐    ┌─────────────────────┐
│  SITE CITOYEN    │    │  ESPACE SUPER ADMIN │
│  localhost:8080  │    │  localhost:8080/    │
│                  │    │  superadmin         │
│  Citizens        │    │                     │
│  • /             │    │  Super Admins       │
│  • /signaler     │    │  • /superadmin/     │
│  • /carte        │    │  • /superadmin/     │
│  • /dashboard    │    │    dashboard        │
│                  │    │  • /superadmin/     │
│  useCitizenAuth  │    │    signalements     │
│  localStorage:   │    │  • /superadmin/     │
│    citizen_token │    │    utilisateurs     │
│    citizen_user  │    │  • ... (11 pages)   │
│    citizen_role  │    │                     │
└──────────────────┘    │  useSuperAdminAuth  │
                        │  localStorage:      │
                        │    admin_token      │
                        │    admin_user       │
                        │    admin_role       │
                        └─────────────────────┘
```

---

## 🔑 Principes clés

### 1. **Sessions isolées dans le localStorage**

**Côté Citoyen** (`useCitizenAuth`):
```typescript
localStorage.setItem('citizen_token', token);
localStorage.setItem('citizen_user', JSON.stringify(user));
localStorage.setItem('citizen_role', role); // "citizen" ou "municipal_admin"
```

**Côté Super Admin** (`useSuperAdminAuth`):
```typescript
localStorage.setItem('admin_token', token);
localStorage.setItem('admin_user', JSON.stringify(admin));
localStorage.setItem('admin_role', 'super_admin');
```

→ **Aucun conflit** : les clés sont différentes  
→ **Indépendance totale** : un utilisateur peut être connecté sur les deux interfaces en même temps

---

### 2. **Même backend, mêmes données**

Les deux hooks appellent **exactement la même API** :

```typescript
// useCitizenAuth.tsx
const res = await fetch(`${API_URL}/auth/signin`, { ... });

// useSuperAdminAuth.tsx  
const res = await fetch(`${API_URL}/auth/signin`, { ... });
```

→ **Même table `users`**  
→ **Mêmes rôles stockés en BD** (`citizen`, `municipal_admin`, `super_admin`)  
→ **Mêmes endpoints** (`/reports`, `/auth/signin`, etc.)

---

### 3. **Providers React indépendants**

Dans `App.tsx` :

```tsx
<CitizenAuthProvider>
  <Routes>
    {/* Routes publiques (site normal) */}
    <Route path="/" element={<Index />} />
    <Route path="/dashboard" element={<Dashboard />} />
    {/* ... */}
  </Routes>
</CitizenAuthProvider>

<SuperAdminAuthProvider>
  <Routes>
    {/* Routes privées admin */}
    <Route path="/superadmin" element={<SuperAdminLogin />} />
    <Route path="/superadmin/dashboard" element={
      <SuperAdminProtectedRoute>
        <SuperAdminDashboard />
      </SuperAdminProtectedRoute>
    } />
    {/* ... */}
  </Routes>
</SuperAdminAuthProvider>
```

→ **Deux arbres React séparés**  
→ **Chaque provider gère son propre contexte**  
→ **Pas de partage d'état entre les deux**

---

## 📁 Fichiers créés/modifiés

### NOUVEAUX FICHIERS

#### 1. `src/hooks/useCitizenAuth.tsx` (NOUVEAU)
- Authentification pour les citoyens
- Stocke dans `citizen_*` keys
- Bloque les comptes `super_admin`
- Redirige vers `/` après connexion

#### 2. `src/hooks/useSuperAdminAuth.tsx` (NOUVEAU)
- Authentification pour super admins uniquement
- Stocke dans `admin_*` keys
- Bloque les comptes non-super_admin
- Redirige vers `/superadmin/dashboard` après connexion

#### 3. `src/components/guards/SuperAdminProtectedRoute.tsx` (NOUVEAU)
- Protège les routes super admin
- Affiche le login si non authentifié
- Utilise `useSuperAdminAuth`

---

### FICHIERS MODIFIÉS

#### 4. `src/App.tsx`
- Remplace `AuthProvider` unique par **DEUX providers séparés**
- Sépare les routes citoyennes et admin
- Utilise `SuperAdminProtectedRoute` pour chaque route admin

#### 5. Tous les composants utilisant l'authentification
**AVANT** :
```typescript
import { useAuth } from "@/hooks/useAuth";
const { user, signIn, signOut } = useAuth();
```

**APRÈS** :
```typescript
import { useCitizenAuth } from "@/hooks/useCitizenAuth";
const { user, signIn, signOut } = useCitizenAuth();
```

**Composants migrés** :
- `Header.tsx`
- `BottomNav.tsx`
- `ProtectedRoute.tsx`
- `SuperAdminRoute.tsx`
- `ReportForm.tsx`
- `ReportCard.tsx`
- `ReportDetail.tsx`
- `CommentForm.tsx`
- `CommentItem.tsx`
- `Dashboard.tsx`
- `MesSignalements.tsx`
- `MonSignalementDetail.tsx`
- `MonProfil.tsx`
- `DashboardSidebar.tsx`
- `Connexion.tsx`
- `useVote.ts`
- `useComments.ts`

---

## 🔄 Flux de connexion

### CAS 1 : Un citoyen se connecte

1. Va sur `http://localhost:8080/connexion`
2. Remplit email/mot de passe
3. Appelle `POST http://localhost:3001/auth/signin`
4. Backend vérifie dans MySQL → rôle = `"citizen"`
5. Frontend stocke dans :
   ```javascript
   localStorage.setItem('citizen_token', token);
   localStorage.setItem('citizen_user', {...});
   localStorage.setItem('citizen_role', 'citizen');
   ```
6. Redirection vers `/` (accueil)
7. Voit : signalements, carte, dashboard citoyen

---

### CAS 2 : Un super admin se connecte

1. Va sur `http://localhost:8080/superadmin`
2. Remplit email/mot de passe
3. Appelle `POST http://localhost:3001/auth/signin`
4. Backend vérifie dans MySQL → rôle = `"super_admin"`
5. Frontend stocke dans :
   ```javascript
   localStorage.setItem('admin_token', token);
   localStorage.setItem('admin_user', {...});
   localStorage.setItem('admin_role', 'super_admin');
   ```
6. Redirection vers `/superadmin/dashboard`
7. Voit : TOUTES les données (stats, users, signalements, directeurs...)

---

### CAS 3 : Un super admin essaie de se connecter sur le site citoyen

1. Va sur `http://localhost:8080/connexion`
2. Se connecte avec son compte super_admin
3. `useCitizenAuth` détecte `role === "super_admin"`
4. **Bloque la connexion** avec erreur :
   > "Ce compte administrateur doit se connecter via l'espace admin (/superadmin)."

---

### CAS 4 : Un citoyen essaie de se connecter sur l'espace admin

1. Va sur `http://localhost:8080/superadmin`
2. Se connecte avec son compte citizen
3. `useSuperAdminAuth` détecte `role !== "super_admin"`
4. **Bloque la connexion** avec erreur :
   > "Accès refusé. Ce compte n'est pas un super administrateur."

---

## 🛡️ Sécurité

### Ce qui change :
✅ Sessions **isolées** dans le localStorage  
✅ Chaque interface a **son propre provider React**  
✅ Guards de protection sur **chaque route admin**

### Ce qui NE change PAS :
❌ Le backend (`server.js`) → **TOUCHE PAS**  
❌ La base de données MySQL → **TOUCHE PAS**  
❌ Les endpoints API → **TOUCHE PAS**  
❌ Les tables → **TOUCHE PAS**  
❌ L'authentification JWT → **TOUCHE PAS**

---

## 🎯 Avantages de cette architecture

### 1. **Indépendance totale**
- Un bug sur l'interface citizen n'affecte PAS l'interface admin
- Mises à jour possibles séparément
- Tests facilités

### 2. **Expérience utilisateur optimale**
- Interface citizen : simple, épurée, mobile-first
- Interface admin : complète, tableaux de bord, gestion

### 3. **Maintenance simplifiée**
- Code séparé par responsabilité
- Debugging plus facile
- Équipes peuvent travailler en parallèle

### 4. **Mêmes données, vue différente**
- Citizen voit SES signalements
- Admin voit TOUS les signalements + stats + users
- **Une seule source de vérité** (MySQL)

---

## 📊 Comparaison avant/après

| Aspect | AVANT (v1) | APRÈS (v2) |
|--------|-----------|------------|
| Auth Provider | 1 seul (`AuthProvider`) | 2 séparés (`CitizenAuthProvider` + `SuperAdminAuthProvider`) |
| LocalStorage | `token`, `user`, `role` | `citizen_*` ET `admin_*` |
| Hook auth | `useAuth()` | `useCitizenAuth()` OU `useSuperAdminAuth()` |
| Routes | Mélangées dans App.tsx | Séparées par provider |
| Interface admin | Dans le même flux | Complètement isolée |
| Conflits sessions | Possibles | **IMPOSSIBLES** ✅ |

---

## 🚀 Guide de test

### Test 1 : Connexion citizen
```bash
# Ouvrir http://localhost:8080/connexion
Email: citizen@test.com
Password: password

# Vérifier dans Console DevTools → Application → Local Storage
✓ citizen_token présent
✓ citizen_user présent
✓ citizen_role = "citizen"

# Navigation
✓ Voit page d'accueil
✓ Peut créer signalements
✓ Voit dashboard citoyen
```

### Test 2 : Connexion super admin
```bash
# Ouvrir http://localhost:8080/superadmin
Email: admin@cityfix.bj
Password: admin123

# Vérifier dans Console DevTools → Application → Local Storage
✓ admin_token présent
✓ admin_user présent
✓ admin_role = "super_admin"

# Navigation
✓ Voit dashboard bleu
✓ Voit tous signalements
✓ Voit statistiques
✓ Voit gestion utilisateurs
```

### Test 3 : Double connexion (simultanée)
```bash
# Onglet 1 : citizen@test.com connecté
# Onglet 2 : admin@cityfix.bj connecté

# Vérifier
✓ citizen_* dans Onglet 1
✓ admin_* dans Onglet 2
✓ Aucun conflit ✅
```

---

## 🔧 Dépannage

### Problème : "Cannot find name 'useCitizenAuth'"
**Solution** : Vérifier que le fichier `src/hooks/useCitizenAuth.tsx` existe

### Problème : "Property 'user' does not exist"
**Solution** : Remplacer `user` par `admin` si dans le contexte super admin

### Problème : Sessions qui se mélangent
**Solution** : Vider le localStorage complètement
```javascript
localStorage.clear();
```

---

## 📝 Checklist migration

- [x] Créer `useCitizenAuth.tsx`
- [x] Créer `useSuperAdminAuth.tsx`
- [x] Créer `SuperAdminProtectedRoute.tsx`
- [x] Réécrire `App.tsx`
- [ ] Migrer tous les composants vers `useCitizenAuth`
- [ ] Tester connexion citizen
- [ ] Tester connexion admin
- [ ] Tester double connexion
- [ ] Mettre à jour documentation

---

## 🎓 Résumé pour développeurs

**Règle d'or** :
- Site citizen → utilise `useCitizenAuth`
- Espace admin → utilise `useSuperAdminAuth`
- **JAMAIS** mélanger les deux

**Exemple** :
```typescript
// ❌ FAUX - dans une page citizen
import { useSuperAdminAuth } from "@/hooks/useSuperAdminAuth";

// ✅ BON - dans une page citizen
import { useCitizenAuth } from "@/hooks/useCitizenAuth";

// ✅ BON - dans une page admin
import { useSuperAdminAuth } from "@/hooks/useSuperAdminAuth";
```

---

**FIN DU DOCUMENT** ✅
