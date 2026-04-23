# 📋 Modifications Admin Municipal - Affichage Zone + Catégorie

Date : 22 avril 2026
Objectif : Intégrer la `category` et `city` dans le dashboard Admin Municipal

---

## 📝 Fichiers Modifiés

### 1. **server/server.js** - Route POST `/auth/signin`

**Changement Principal :**
- Requête SQL optimisée avec JOINs pour récupérer en une seule requête :
  - `id, email, full_name, phone, avatar_url` (depuis `users` et `profiles`)
  - `role, city` (depuis `user_roles`)
  - `category` (depuis `director_requests` avec status='approved')

**Avant :**
```javascript
// Multiple requêtes séparées
const [users] = await connection.query(
  'SELECT u.id, u.email, u.password_hash, p.full_name FROM users u LEFT JOIN profiles p ON u.id = p.user_id WHERE u.email = ?',
  [email]
);
const [roles] = await connection.query('SELECT role FROM user_roles WHERE user_id = ? LIMIT 1', [user.id]);
const [directorData] = await connection.query('SELECT category FROM director_requests WHERE user_id = ? AND status = "approved" LIMIT 1', [user.id]);
```

**Après :**
```javascript
// Requête optimisée avec JOINs
const [results] = await connection.query(
  `SELECT 
    u.id, 
    u.email, 
    u.password_hash, 
    p.full_name,
    p.phone,
    p.avatar_url,
    ur.role,
    ur.city,
    dr.category
  FROM users u
  LEFT JOIN profiles p ON u.id = p.user_id
  LEFT JOIN user_roles ur ON u.id = ur.user_id
  LEFT JOIN director_requests dr ON u.id = dr.user_id AND dr.status = 'approved'
  WHERE u.email = ?
  LIMIT 1`,
  [email]
);
```

**Réponse JSON modifiée :**
```json
{
  "success": true,
  "role": "municipal_admin",
  "token": "...",
  "user": {
    "id": "...",
    "email": "admin@example.com",
    "full_name": "Nom Admin",
    "phone": "...",
    "avatar_url": "...",
    "role": "municipal_admin",
    "city": "Porto-Novo",
    "category": "waste"
  }
}
```

---

### 2. **src/hooks/useCitizenAuth.tsx** - Interface CitizenUser

**Changement :**
Interface `CitizenUser` mise à jour pour inclure les champs :

```typescript
export interface CitizenUser {
  id: string;
  email: string;
  full_name?: string;
  role?: "citizen" | "municipal_admin";
  phone?: string;
  city?: string;              // ✅ AJOUT : ville de l'admin
  avatar_url?: string;
  category?: string;          // ✅ AJOUT : catégorie de l'admin
}
```

---

### 3. **src/components/dashboard/DashboardSidebar.tsx**

**Changements :**

#### a. Imports ajoutés :
```typescript
import { Badge } from "@/components/ui/badge";
import { MapPin, Briefcase, BadgeCheck } from "lucide-react";
import { CATEGORY_LABELS, ReportCategory } from "@/types/report";
```

#### b. Nouvelle section d'infos Admin Municipal (après le logo) :

```typescript
{/* Admin Municipal Info Section */}
{user?.role === 'municipal_admin' && (
  <div className="px-6 py-4 border-b border-primary/20 space-y-3">
    {/* Zone */}
    {user.city && (
      <div className="space-y-1">
        <p className="text-xs font-medium text-muted-foreground flex items-center gap-2">
          <MapPin className="h-3 w-3" />
          Zone
        </p>
        <Badge className="w-full justify-center bg-blue-100 text-blue-700 border border-blue-200 hover:bg-blue-100">
          {user.city}
        </Badge>
      </div>
    )}

    {/* Catégorie */}
    {user.category && (
      <div className="space-y-1">
        <p className="text-xs font-medium text-muted-foreground flex items-center gap-2">
          <Briefcase className="h-3 w-3" />
          Catégorie
        </p>
        <Badge className="w-full justify-center bg-purple-100 text-purple-700 border border-purple-200 hover:bg-purple-100">
          {CATEGORY_LABELS[user.category as ReportCategory] || user.category}
        </Badge>
      </div>
    )}

    {/* Statut */}
    <div className="space-y-1">
      <p className="text-xs font-medium text-muted-foreground flex items-center gap-2">
        <BadgeCheck className="h-3 w-3" />
        Statut
      </p>
      <Badge className="w-full justify-center bg-green-100 text-green-700 border border-green-200 hover:bg-green-100">
        Admin Municipal
      </Badge>
    </div>
  </div>
)}
```

**Styles des Badges :**
- **Zone** : `bg-blue-100 text-blue-700 border-blue-200`
- **Catégorie** : `bg-purple-100 text-purple-700 border-purple-200`
- **Statut** : `bg-green-100 text-green-700 border-green-200`

---

### 4. **server/routes/dashboard.js** - Route GET `/dashboard/reports`

**Changement :**
Ajout du filtrage par `category` en plus de `city` pour les admin municipaux

**Avant :**
```javascript
// Filtrage uniquement par city
WHERE LOWER(TRIM(r.city)) = LOWER(TRIM(?))
  AND r.status IN ('reported', 'pending', 'confirmed', 'in_progress', 'resolved')
ORDER BY r.created_at DESC
```

**Après :**
```javascript
// 1️⃣ Récupérer aussi la catégorie de l'admin municipal
const [directorData] = await connection.query(
  'SELECT category FROM director_requests WHERE user_id = ? AND status = "approved" LIMIT 1',
  [userId]
);
const adminCategory = directorData.length > 0 ? directorData[0].category : null;

// 2️⃣ Ajouter le filtre optionnel par catégorie
let query = `SELECT ... FROM reports r ... 
  WHERE LOWER(TRIM(r.city)) = LOWER(TRIM(?))
    AND r.status IN (...)`;

const queryParams = [adminCity];

if (adminCategory) {
  query += ` AND r.category = ?`;
  queryParams.push(adminCategory);
}

const [reports] = await connection.query(query, queryParams);

// 3️⃣ Inclure la catégorie dans la réponse
res.json({
  success: true,
  count: transformedReports.length,
  city: adminCity,
  category: adminCategory,    // ✅ AJOUT
  reports: transformedReports
});
```

---

## 🧪 Tests à Effectuer

### Test 1 : Login Admin Municipal
1. Aller sur `/connexion`
2. Se connecter avec un compte Admin Municipal (créé via director-signup)
3. Vérifier que `city` et `category` sont présents dans le localStorage sous clé `citizen_user`

### Test 2 : Affichage Sidebar
1. Après login, aller sur `/dashboard`
2. Vérifier que la sidebar affiche :
   - **Zone** : Nom de la ville (ex: "Porto-Novo")
   - **Catégorie** : Label traduit (ex: "Déchets" pour "waste")
   - **Statut** : "Admin Municipal"
3. Badges avec couleurs correctes

### Test 3 : Filtrage Signalements
1. Sur le dashboard, aller à l'onglet "Signalements"
2. Vérifier que :
   - Seuls les signalements de la **même ville** s'affichent
   - Seuls les signalements de la **même catégorie** s'affichent (si l'admin a une catégorie)
   - Pas de signalements avec statut "rejected"

### Test 4 : API Profil
1. Appel GET `/users/profile` avec token admin
2. Réponse doit inclure `city` et `category`

---

## 📊 Diagramme de Flux

```
Login (POST /auth/signin)
    ↓
Requête SQL avec JOINs (users + profiles + user_roles + director_requests)
    ↓
Réponse JSON avec { user: { id, email, role, city, category } }
    ↓
Stockage localStorage (clé: citizen_user)
    ↓
useCitizenAuth() retourne { user, role, token }
    ↓
DashboardSidebar lit user.city et user.category
    ↓
Affichage badges Zone/Catégorie/Statut
```

---

## 🔐 Sécurité

✅ **Token JWT requis** pour accéder aux endpoints protégés
✅ **Rôle municipal_admin requis** pour `/dashboard/reports`
✅ **Filtrage backend** : Les signalements sont filtrés côté serveur (pas de leak de données)
✅ **Validation city et category** depuis les tables autorisées

---

## 📦 Structure Base de Données (Non Modifiée)

```
users (id, email, password_hash, ...)
├── profiles (user_id, full_name, city, phone, avatar_url, ...)
├── user_roles (user_id, role, city)
└── director_requests (user_id, category, commune, status='approved')

reports (id, title, category, city, status, ...)
```

---

## ✨ Résultat Final

Sidebar Admin Municipal affichera :

```
╔════════════════════╗
║   Dashboard       ║
╠════════════════════╣
║ 📍 Zone           ║
║  [Porto-Novo]     ║
║                    ║
║ 💼 Catégorie      ║
║  [Déchets]        ║
║                    ║
║ ✓ Statut          ║
║  [Admin Municipal] ║
╠════════════════════╣
║ Vue d'ensemble    ║
║ Signalements      ║
║ Mon Profil        ║
║ Paramètres        ║
╠════════════════════╣
║ Déconnexion       ║
╚════════════════════╝
```

---

## 🚀 Déploiement

**Backend :**
```bash
cd server
npm install
npm run dev  # ou node server.js
```

**Frontend :**
```bash
npm run dev  # ou bun dev
```

Tous les changements sont compatibles avec la version existante. Aucune migration DB requise.
