# 🏢 Structure Détaillée - Page Agences de Service (Directeurs.tsx)

## 📍 Informations Générales

- **Fichier :** `src/pages/superadmin/Directeurs.tsx`
- **Route :** `/superadmin/agences`
- **Taille :** 356 lignes
- **Dernière modification :** 26 Mars 2026

---

## 🎯 Objectif de la Page

Gérer les demandes d'inscription des **agences de service** (directeurs) :
- ✅ Visualiser toutes les demandes
- ✅ Filtrer par statut
- ✅ Approuver les demandes valides
- ✅ Rejeter les demandes incorrectes
- ✅ Voir les détails complets d'une agence

---

## 📦 Imports

```typescript
import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useSuperAdminAuth } from "@/hooks/useSuperAdminAuth";
import { SuperAdminHeader } from "@/components/superadmin/SuperAdminHeader";
import { Sidebar } from "@/components/layout/SuperAdminSidebar";
import { UserCheck, UserX, Eye, RefreshCw, ChevronDown, FileText } from "lucide-react";
import { toast } from "sonner";
```

### Icônes Utilisées
| Icône | Utilisation |
|-------|-------------|
| `UserCheck` | Bouton "Approuver" |
| `UserX` | Bouton "Rejeter" |
| `Eye` | Bouton "Voir" |
| `RefreshCw` | Bouton "Actualiser" + Loading spinner |
| `ChevronDown` | Dropdown du filtre |
| `FileText` | État vide (aucune agence) |

---

## 🔷 Interface des Données

```typescript
interface AgencyRequest {
  id: string;              // Identifiant unique
  full_name: string;       // Nom complet du directeur
  email: string;           // Adresse email
  phone?: string;          // Téléphone (optionnel)
  category: string;        // Catégorie de l'agence
  commune: string;         // Commune/localisation
  status: string;          // Statut de la demande
  created_at: string;      // Date de création
  avatar_url?: string;     // URL de la photo (optionnel)
}
```

---

## 🔍 Type de Filtre

```typescript
type FilterType = "pending" | "validated" | "rejected";
```

### Options de Filtre
```typescript
const filterOptions = [
  { key: "pending", label: "En attente" },
  { key: "validated", label: "Validés" },
  { key: "rejected", label: "Rejetés" },
];
```

---

## 🎛️ States du Composant

```typescript
// Navigation
const navigate = useNavigate();

// Authentification
const { token } = useSuperAdminAuth();

// Interface
const [sidebarOpen, setSidebarOpen] = useState(false);
const [dropdownOpen, setDropdownOpen] = useState(false);

// Données
const [requests, setRequests] = useState<AgencyRequest[]>([]);
const [loading, setLoading] = useState(true);

// Filtrage
const [filter, setFilter] = useState<FilterType>("pending");
```

---

## 🔌 API Endpoints

### 1. Récupérer les demandes
```typescript
GET http://localhost:3001/admin/director-requests
Headers: { "Authorization": "Bearer {token}" }
Response: AgencyRequest[]
```

### 2. Approuver une demande
```typescript
POST http://localhost:3001/admin/director-requests/:id/approve
Headers: { "Authorization": "Bearer {token}" }
Response: Success/Error
```

### 3. Rejeter une demande
```typescript
POST http://localhost:3001/admin/director-requests/:id/reject
Headers: { "Authorization": "Bearer {token}" }
Response: Success/Error
```

---

## ⚙️ Fonctions Principales

### 1. `fetchRequests()` - Chargement des données
```typescript
const fetchRequests = async () => {
  try {
    setLoading(true);
    const res = await fetch(`${API_URL}/admin/director-requests`, {
      headers: { "Authorization": `Bearer ${token}` }
    });
    const data = await res.json();
    setRequests(Array.isArray(data) ? data : []);
  } catch {
    toast.error("Erreur de connexion au serveur");
    setRequests([]);
  } finally {
    setLoading(false);
  }
};
```

**Quand est appelée ?**
- Au montage du composant (`useEffect`)
- Après une approbation
- Après un rejet
- Au clic sur "Actualiser"

---

### 2. `filteredRequests` - Filtrage des données
```typescript
const filteredRequests = useMemo(() => {
  switch (filter) {
    case "pending":
      return requests.filter(r => r.status === "pending");
    case "validated":
      return requests.filter(r => r.status === "approved");
    case "rejected":
      return requests.filter(r => r.status === "rejected");
    default:
      return requests.filter(r => r.status === "pending");
  }
}, [requests, filter]);
```

**Logique de filtrage :**
- `pending` →affiche `status === "pending"`
- `validated` → affiche `status === "approved"` (⚠️ mapping)
- `rejected` → affiche `status === "rejected"`

---

### 3. `handleApprove()` - Approuver une agence
```typescript
const handleApprove = async (id: string) => {
  try {
    await fetch(`${API_URL}/admin/director-requests/${id}/approve`, {
      method: "POST",
      headers: { "Authorization": `Bearer ${token}` }
    });
    toast.success("Agence approuvée !");
    fetchRequests(); // Recharge la liste
  } catch {
    toast.error("Erreur lors de l'approbation");
  }
};
```

---

### 4. `handleReject()` - Rejeter une agence
```typescript
const handleReject = async (id: string) => {
  try {
    await fetch(`${API_URL}/admin/director-requests/${id}/reject`, {
      method: "POST",
      headers: { "Authorization": `Bearer ${token}` }
    });
    toast.error("Agence rejetée");
    fetchRequests(); // Recharge la liste
  } catch {
    toast.error("Erreur lors du rejet");
  }
};
```

---

### 5. `getInitials()` - Générer les initiales
```typescript
const getInitials = (name: string) => {
  return name
    .split(" ")
    .map(n => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};
```

**Exemples :**
- `"Jean Dupont"` → `"JD"`
- `"Marie Claire Martin"` → `"MM"`

---

### 6. `getStatusBadge()` - Badge de statut
```typescript
const getStatusBadge = (status: string) => {
  switch (status) {
    case "pending":
      return (
        <span className="px-3 py-1 rounded-full text-xs font-semibold 
          bg-yellow-100 text-yellow-800">
          En attente
        </span>
      );
    case "approved":
      return (
        <span className="px-3 py-1 rounded-full text-xs font-semibold 
          bg-green-100 text-green-800">
          Approuvée
        </span>
      );
    case "rejected":
      return (
        <span className="px-3 py-1 rounded-full text-xs font-semibold 
          bg-red-100 text-red-800">
          Rejetée
        </span>
      );
    default:
      return (
        <span className="px-3 py-1 rounded-full text-xs font-semibold 
          bg-gray-100 text-gray-800">
          {status}
        </span>
      );
  }
};
```

---

### 7. `formatDate()` - Formatage des dates
```typescript
const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};
```

**Exemple :**
- `"2026-03-26T10:30:00Z"` → `"26 mars 2026"`

---

## 🎨 Structure du Template

### Layout Principal
```
┌─────────────────────────────────────────────────┐
│ Sidebar │ SuperAdminHeader                      │
│         ├───────────────────────────────────────┤
│         │ Main Content                          │
│         │  ┌─────────────────────────────────┐  │
│         │  │ Header + Filtre                 │  │
│         │  ├─────────────────────────────────┤  │
│         │  │ Tableau des Agences             │  │
│         │  │ ou Loading                      │  │
│         │  │ ou Empty State                  │  │
│         │  └─────────────────────────────────┘  │
│         └───────────────────────────────────────┘
└─────────────────────────────────────────────────┘
```

---

## 📊 Structure du Tableau

### Header du Tableau
```html
<thead>
  <tr className="bg-primary text-primary-foreground text-xs uppercase tracking-wider">
    <th>Photo</th>
    <th>Nom complet</th>
    <th>Email</th>
    <th>Téléphone</th>
    <th>Catégorie</th>
    <th>Commune</th>
    <th>Date</th>
    <th>Statut</th>
    <th>Actions</th>
  </tr>
</thead>
```

### Lignes du Tableau
```html
<tbody>
  {filteredRequests.map((req, index) => (
    <tr className={index % 2 === 0 ? "bg-card" : "bg-muted/30"}>
      <td>Photo (avatar ou initiales)</td>
      <td>Nom complet</td>
      <td>Email</td>
      <td>Téléphone</td>
      <td>Catégorie (badge)</td>
      <td>Commune</td>
      <td>Date formatée</td>
      <td>Badge de statut</td>
      <td>Boutons d'action</td>
    </tr>
  ))}
</tbody>
```

---

## 🖼️ Colonnes Détaillées

### 1. Photo
```tsx
{req.avatar_url ? (
  <img 
    src={req.avatar_url}
    className="w-11 h-11 rounded-full object-cover border-2 border-primary/20"
  />
) : (
  <div className="w-11 h-11 rounded-full bg-secondary/20 
    flex items-center justify-center border-2 border-secondary/30">
    <span className="text-secondary-foreground font-bold text-sm">
      {getInitials(req.full_name)}
    </span>
  </div>
)}
```

### 2-6. Informations Simples
```tsx
<td className="px-4 py-3">
  <span className="font-semibold text-foreground text-sm">
    {req.full_name}
  </span>
</td>

<td className="px-4 py-3">
  <span className="text-muted-foreground text-sm">{req.email}</span>
</td>

<td className="px-4 py-3">
  <span className="text-muted-foreground text-sm">
    {req.phone || "—"}
  </span>
</td>

<td className="px-4 py-3">
  <span className="px-2 py-1 bg-primary/10 text-primary 
    rounded-md text-xs font-medium">
    {req.category}
  </span>
</td>

<td className="px-4 py-3">
  <span className="text-muted-foreground text-sm">{req.commune}</span>
</td>
```

### 7. Date
```tsx
<td className="px-4 py-3">
  <span className="text-muted-foreground text-sm">
    {formatDate(req.created_at)}
  </span>
</td>
```

### 8. Statut
```tsx
<td className="px-4 py-3">
  {getStatusBadge(req.status)}
</td>
```

### 9. Actions
```tsx
<td className="px-4 py-3">
  <div className="flex gap-2 justify-end">
    {req.status === "pending" && (
      <>
        <button onClick={() => handleApprove(req.id)}
          className="bg-green-500 hover:bg-green-600">
          <UserCheck /> Approuver
        </button>
        <button onClick={() => handleReject(req.id)}
          className="bg-red-500 hover:bg-red-600">
          <UserX /> Rejeter
        </button>
      </>
    )}
    <button onClick={() => navigate(`/superadmin/agences/${req.id}`)}
      className="bg-primary hover:bg-primary/90">
      <Eye /> Voir
    </button>
  </div>
</td>
```

---

## 🎨 Système de Couleurs

### Éléments du Design
| Élément | Classe CSS | Couleur |
|---------|------------|---------|
| Header du tableau | `bg-primary` | Bleu principal |
| Texte header | `text-primary-foreground` | Blanc |
| Lignes paires | `bg-card` | Blanc |
| Lignes impaires | `bg-muted/30` | Gris très clair |
| Hover lignes | `hover:bg-primary/5` | Bleu très clair |
| Bordures | `border-primary/10` | Bleu pâle |
| Badge catégorie | `bg-primary/10 text-primary` | Bleu clair |
| Initiales avatar | `bg-secondary/20` | Couleur secondaire |
| Bouton Approuver | `bg-green-500` | Vert |
| Bouton Rejeter | `bg-red-500` | Rouge |
| Bouton Voir | `bg-primary` | Bleu |
| Dropdown actif | `bg-primary/10 text-primary` | Bleu clair |

---

## 🔄 États de la Page

### 1. État de Chargement
```tsx
{loading ? (
  <div className="flex items-center justify-center py-20">
    <RefreshCw className="w-8 h-8 animate-spin text-primary" />
    <span className="ml-3 text-muted-foreground font-medium">
      Chargement...
    </span>
  </div>
) : (
  /* Contenu */
)}
```

### 2. État Vide (Aucun résultat)
```tsx
{filteredRequests.length === 0 ? (
  <div className="flex flex-col items-center justify-center py-20 
    bg-card rounded-xl shadow-sm border border-primary/20">
    <div className="w-16 h-16 bg-muted rounded-full 
      flex items-center justify-center mb-4">
      <FileText className="w-8 h-8 text-muted-foreground" />
    </div>
    <p className="text-muted-foreground font-medium">
      Aucune agence trouvée
    </p>
    <p className="text-muted-foreground text-sm mt-1">
      Essayez un autre filtre
    </p>
  </div>
) : (
  /* Tableau */
)}
```

---

## 📐 Responsive Design

### Desktop (≥1024px)
- Sidebar visible (`lg:ml-64`)
- Tableau complet avec toutes les colonnes
- Actions visibles à droite

### Mobile (<1024px)
- Sidebar cachée (menu hamburger)
- Tableau avec scroll horizontal (`overflow-x-auto`)
- Largeur minimale du tableau : `min-w-[900px]`

---

## 🎯 Workflow Utilisateur

### Scénario 1 : Approuver une agence
```
1. SuperAdmin arrive sur /superadmin/agences
2. Voit la liste filtrée (par défaut: "En attente")
3. Clique sur "Approuver" (bouton vert)
4. Confirmation: toast "Agence approuvée !"
5. Rechargement automatique de la liste
6. L'agence disparaît de "En attente"
```

### Scénario 2 : Rejeter une agence
```
1. SuperAdmin voit une demande invalide
2. Clique sur "Rejeter" (bouton rouge)
3. Confirmation: toast "Agence rejetée"
4. Rechargement automatique
5. L'agence passe dans "Rejetés"
```

### Scénario 3 : Voir les détails
```
1. SuperAdmin clique sur "Voir" (bouton bleu)
2. Navigation vers /superadmin/agences/:id
3. Affichage du profil complet de l'agence
```

### Scénario 4 : Changer le filtre
```
1. SuperAdmin clique sur le dropdown
2. Sélectionne "Validés", "Rejetés" ou "En attente"
3. Le tableau se met à jour instantanément
4. Le compteur affiche: "X résultat(s) — Filtre"
```

---

## 🔧 Points Techniques Importants

### 1. useMemo pour le filtrage
```typescript
// ✅ Bonne pratique : évite les re-calculs inutiles
const filteredRequests = useMemo(() => {
  // Logique de filtrage
}, [requests, filter]);
```

### 2. État initial du filtre
```typescript
// Par défaut: affiche uniquement les demandes en attente
const [filter, setFilter] = useState<FilterType>("pending");
```

### 3. Rechargement après action
```typescript
// Après approbation ou rejet
fetchRequests(); // Recharge les données depuis l'API
```

### 4. Gestion des erreurs
```typescript
try {
  // Requête API
} catch {
  toast.error("Message d'erreur");
}
```

---

## 📝 Résumé des Fonctionnalités

| Fonctionnalité | Statut | Détails |
|----------------|--------|---------|
| Affichage des demandes | ✅ | Tableau complet avec 9 colonnes |
| Filtrage par statut | ✅ | 3 options (pending/validated/rejected) |
| Approbation | ✅ | Bouton vert + API call |
| Rejet | ✅ | Bouton rouge + API call |
| Voir détails | ✅ | Navigation vers page détail |
| Actualisation | ✅ | Rechargement manuel |
| Avatar | ✅ | Photo ou initiales |
| Badges de statut | ✅ | Couleur selon statut |
| État vide | ✅ | Message quand aucun résultat |
| Loading | ✅ | Spinner pendant le chargement |
| Responsive | ✅ | Scroll horizontal sur mobile |
| Design uniforme | ✅ | Variables CSS du design system |

---

**Dernière mise à jour :** 26 Mars 2026
