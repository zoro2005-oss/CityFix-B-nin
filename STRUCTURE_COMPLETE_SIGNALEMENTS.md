# 📋 Structure Complète - Module Signalements

## 📅 Date : 13 Avril 2026

---

## 📑 Sommaire

1. [Vue d'ensemble](#vue-densemble)
2. [Architecture des fichiers](#architecture-des-fichiers)
3. [Page Citoyen - Signalements.tsx](#1-page-citoyen---signalementstsx)
4. [Page SuperAdmin - Signalements.tsx](#2-page-superadmin---signalementstsx)
5. [Page SuperAdmin - SignalementDetail.tsx](#3-page-superadmin---signalementdetailtsx)
6. [Page Dashboard - MesSignalements.tsx](#4-page-dashboard---messignalementstsx)
7. [Page Dashboard - MonSignalementDetail.tsx](#5-page-dashboard---monsignalementdetailtsx)
8. [APIs et Endpoints](#apis-et-endpoints)
9. [Types et Interfaces](#types-et-interfaces)
10. [Workflow complet](#workflow-complet)

---

## 🎯 Vue d'ensemble

Le module **Signalements** permet aux citoyens de consulter, suivre et gérer les problèmes urbains signalés, tandis que les SuperAdmins peuvent les valider, rejeter et superviser.

### Rôles et Fonctionnalités

| Rôle | Pages | Fonctionnalités |
|------|-------|-----------------|
| **Citoyen** | Signalements, MesSignalements, MonSignalementDetail | Voir tous les signalements, Voir ses signalements, Modifier ses signalements, Suivre le statut |
| **SuperAdmin** | SuperAdmin/Signalements, SuperAdmin/SignalementDetail | Voir tous les signalements, Filtrer par statut, Confirmer/Rejeter, Voir les détails complets |

---

## 📁 Architecture des fichiers

```
src/pages/
├── Signalements.tsx                      # 📋 Liste publique (Citoyen)
├── dashboard/
│   ├── MesSignalements.tsx               # 👤 Mes signalements (Citoyen connecté)
│   └── MonSignalementDetail.tsx          # 🔍 Détail + modification (Citoyen)
└── superadmin/
    ├── Signalements.tsx                  # 🛡️ Gestion des signalements (SuperAdmin)
    └── SignalementDetail.tsx             # 📄 Détail complet (SuperAdmin)

src/components/
├── reports/
│   ├── ReportCard.tsx                    # 🃏 Carte de signalement
│   ├── ReportForm.tsx                    # 📝 Formulaire de signalement
│   ├── StatsCards.tsx                    # 📊 Statistiques
│   └── StatusBadge.tsx                   # 🏷️ Badge de statut
└── layout/
    └── Layout.tsx                        # 🏗️ Layout principal

src/hooks/
├── useReportsBackend.ts                  # 🔌 Hook API backend
└── useCitizenAuth.tsx                    # 🔐 Authentification citoyen

src/types/
└── report.ts                             # 📐 Types TypeScript
```

---

## 1. Page Citoyen - Signalements.tsx

**Chemin :** `src/pages/Signalements.tsx`

**Lignes :** 201

**Rôle :** Page publique listant tous les signalements avec filtres avancés

### 📊 Structure

```typescript
// Imports principaux
import { useReportsBackend } from "@/hooks/useReportsBackend";
import { ReportCard } from "@/components/reports/ReportCard";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/animations/ScrollReveal";

// State
const { reports, loading } = useReportsBackend();
const [searchTerm, setSearchTerm] = useState("");
const [selectedCategory, setSelectedCategory] = useState<ReportCategory | "all">("all");
const [selectedStatus, setSelectedStatus] = useState<ReportStatus | "all">("all");
```

### 🔍 Système de filtrage

```typescript
const filteredReports = (reports || []).filter((report) => {
  const matchesSearch =
    report.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    report.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    report.city.toLowerCase().includes(searchTerm.toLowerCase());
  
  const matchesCategory = selectedCategory === "all" || report.category === selectedCategory;
  const matchesStatus = selectedStatus === "all" || report.status === selectedStatus;

  return matchesSearch && matchesCategory && matchesStatus;
});
```

### 🎨 Composants UI

1. **Header** : Titre + description
2. **Filtres** :
   - Barre de recherche (titre, description, ville)
   - Dropdown catégorie
   - Dropdown statut
   - Bouton réinitialiser
   - Filtres actifs avec badges supprimables
3. **Résultats** :
   - Compteur de résultats
   - Bouton "Voir sur la carte"
   - Grid de ReportCard avec animations Stagger
4. **État vide** : Message + bouton "Faire un signalement"

### ✨ Fonctionnalités

- ✅ Recherche en temps réel
- ✅ Filtrage par catégorie et statut
- ✅ Animations ScrollReveal et Stagger
- ✅ Responsive grid (1/2/3 colonnes)
- ✅ Lien vers la carte interactive
- ✅ État vide avec CTA

---

## 2. Page SuperAdmin - Signalements.tsx

**Chemin :** `src/pages/superadmin/Signalements.tsx`

**Lignes :** 413

**Rôle :** Interface de gestion des signalements pour SuperAdmin avec tableau et actions

### 📊 Structure

```typescript
// Interface
interface Report {
  id: string;
  title: string;
  description: string;
  category: string;
  status: string;
  city: string;
  address: string;
  created_at: string;
  reporter_name?: string;
  image_url?: string;
}

// State
const { token, signOut } = useSuperAdminAuth();
const [reports, setReports] = useState<Report[]>([]);
const [filter, setFilter] = useState<"pending" | "validated" | "rejected">("pending");
```

### 🔍 Système de filtrage

```typescript
// Lecture depuis l'URL
const params = new URLSearchParams(window.location.search);
const filterParam = params.get('filter');

// Filtrage avec useMemo
const filteredReports = useMemo(() => {
  switch (filter) {
    case "pending":
      return reports.filter(r => 
        r.status === "reported" || r.status === "pending"
      );
    case "validated":
      return reports.filter(r => 
        r.status === "confirmed" || 
        r.status === "validated" || 
        r.status === "resolved"
      );
    case "rejected":
      return reports.filter(r => r.status === "rejected");
    default:
      return reports.filter(r => 
        r.status === "reported" || r.status === "pending"
      );
  }
}, [reports, filter]);
```

### 🎯 Actions disponibles

```typescript
// Confirmer un signalement
const handleConfirm = async (reportId: string) => {
  await fetch(`http://localhost:3001/admin/reports/${reportId}/status`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    },
    body: JSON.stringify({ status: "confirmed" }),
  });
};

// Rejeter un signalement
const handleReject = async (reportId: string) => {
  await fetch(`http://localhost:3001/admin/reports/${reportId}/status`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    },
    body: JSON.stringify({ status: "rejected" }),
  });
};
```

### 📋 Tableau des colonnes

| Colonne | Données | Style |
|---------|---------|-------|
| Photo | Image ou initiale | 45x45px rounded |
| Titre | report.title | Gras |
| Description | report.description (tronqué) | Max-width avec truncate |
| Catégorie | report.category | Badge coloré |
| Ville | report.city | Texte normal |
| Quartier | report.address | Texte normal |
| Date | report.created_at | Formaté fr-FR |
| Auteur | report.reporter_name | Texte normal |
| Statut | Badge coloré | En attente/Validé/Rejeté |
| Actions | Boutons | Confirmer/Rejeter/Voir |

### 🎨 Composants UI

1. **SuperAdminHeader** : Header avec titre et navigation
2. **Sidebar** : Navigation latérale
3. **Filtres** :
   - Bouton Actualiser
   - Dropdown (En attente/Validés/Rejetés)
4. **Tableau** :
   - Header bleu primaire
   - Lignes alternées
   - Hover effect
   - Responsive avec scroll horizontal
5. **État vide** : Icône + message

---

## 3. Page SuperAdmin - SignalementDetail.tsx

**Chemin :** `src/pages/superadmin/SignalementDetail.tsx`

**Lignes :** 380

**Rôle :** Page de détail complète d'un signalement pour SuperAdmin

### 📊 Interface

```typescript
interface ReportDetail {
  id: string;
  title: string;
  description: string;
  category: string;
  status: string;
  city: string;
  address: string;
  latitude?: number;
  longitude?: number;
  created_at: string;
  updated_at?: string;
  reporter_name?: string;
  reporter_email?: string;
  images?: string[];
}
```

### 🎯 Fonctionnalités

1. **Affichage des détails** :
   - Titre et description
   - Catégorie avec icône
   - Localisation (ville, adresse)
   - Coordonnées GPS (latitude, longitude)
   - Date de création et mise à jour
   - Informations du rapporteur
   - Images multiples

2. **Actions** :
   - Confirmer le signalement
   - Rejeter le signalement
   - Retour à la liste

3. **Statuts possibles** :
   - 📋 En attente (reported/pending)
   - ✅ Confirmé (confirmed)
   - ❌ Rejeté (rejected)
   - 🔧 En cours (in_progress)
   - ✅ Résolu (resolved)

### 🔌 API calls

```typescript
// Charger le détail
const response = await fetch(`http://localhost:3001/reports/${id}`, {
  headers: { "Authorization": `Bearer ${token}` }
});

// Changer le statut
const response = await fetch(`http://localhost:3001/admin/reports/${id}/status`, {
  method: "PUT",
  headers: {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}`,
  },
  body: JSON.stringify({ status: "confirmed" })
});
```

---

## 4. Page Dashboard - MesSignalements.tsx

**Chemin :** `src/pages/dashboard/MesSignalements.tsx`

**Lignes :** 110

**Rôle :** Liste des signalements personnels de l'utilisateur connecté

### 📊 Structure

```typescript
const { reports, loading } = useReportsBackend();
const { user } = useCitizenAuth();

// Filtrer uniquement les signalements de l'utilisateur
const userReports = (reports || []).filter(
  report => (report as any).user_id === user?.id
);
```

### 🎨 Design

- **Layout** : Cards avec hover effect
- **Informations affichées** :
  - Icône de catégorie
  - Titre du signalement
  - Badge de statut
  - Description (2 lignes max)
  - Ville et date
  - Flèche de navigation

### ✨ Fonctionnalités

- ✅ Filtrage par utilisateur connecté
- ✅ Navigation vers le détail au clic
- ✅ Compteur de signalements
- ✅ État vide avec message
- ✅ Animations ScrollReveal
- ✅ Responsive vertical

---

## 5. Page Dashboard - MonSignalementDetail.tsx

**Chemin :** `src/pages/dashboard/MonSignalementDetail.tsx`

**Lignes :** 378

**Rôle :** Détail d'un signalement personnel avec possibilité de modification

### 🎯 Fonctionnalités principales

#### 1. **Affichage des détails**

```typescript
- Titre
- Description
- Catégorie avec icône
- Localisation (ville, adresse)
- Statut avec badge
- Date relative (ex: "il y a 3 jours")
- Nombre de votes
- Nombre de commentaires
- Audio (si présent)
- Images
```

#### 2. **Mode édition**

```typescript
const [isEditing, setIsEditing] = useState(false);
const [editedTitle, setEditedTitle] = useState("");
const [editedDescription, setEditedDescription] = useState("");
const [editedAddress, setEditedAddress] = useState("");

// Champs éditables :
- Titre
- Description
- Adresse
```

#### 3. **Sauvegarde**

```typescript
const handleSave = async () => {
  const response = await fetch(`http://localhost:3001/reports/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${authToken}`,
    },
    body: JSON.stringify({
      title: editedTitle,
      description: editedDescription,
      address: editedAddress,
    }),
  });
};
```

### 🎨 Composants

1. **Header** : Bouton retour + titre
2. **Informations principales** :
   - Badge de statut
   - Icône de catégorie
   - Localisation
   - Date relative
3. **Section édition** :
   - Bouton "Modifier"
   - Champs de formulaire
   - Boutons "Sauvegarder" / "Annuler"
4. **Média** :
   - Images
   - Audio (lecteur)
5. **Statistiques** :
   - Votes (thumbs up)
   - Commentaires

---

## 🔌 APIs et Endpoints

### Endpoints Utilisés

| Méthode | Endpoint | Description | Authentification |
|---------|----------|-------------|------------------|
| `GET` | `/reports` | Liste tous les signalements | Bearer token |
| `GET` | `/reports/:id` | Détail d'un signalement | Bearer token |
| `PUT` | `/reports/:id` | Modifier son signalement | Bearer token (citoyen) |
| `PUT` | `/admin/reports/:id/status` | Changer le statut | Bearer token (admin) |

### Réponses API

#### GET /reports

```json
[
  {
    "id": "uuid",
    "title": "Nid de poule sur la route",
    "description": "Description détaillée...",
    "category": "road",
    "status": "reported",
    "city": "Cotonou",
    "address": "Quartier Haie Vive",
    "created_at": "2026-04-13T10:00:00Z",
    "reporter_name": "Jean Dupont",
    "image_url": "https://...",
    "user_id": "uuid"
  }
]
```

#### GET /reports/:id

```json
{
  "id": "uuid",
  "title": "Nid de poule sur la route",
  "description": "Description détaillée...",
  "category": "road",
  "status": "reported",
  "city": "Cotonou",
  "address": "Quartier Haie Vive",
  "latitude": 6.3703,
  "longitude": 2.3912,
  "created_at": "2026-04-13T10:00:00Z",
  "updated_at": "2026-04-13T12:00:00Z",
  "reporter_name": "Jean Dupont",
  "reporter_email": "jean@example.com",
  "images": ["url1", "url2"]
}
```

---

## 📐 Types et Interfaces

### ReportCategory

```typescript
type ReportCategory = 
  | "road"           // 🛣️ Routes
  | "lighting"       // 💡 Éclairage
  | "flood"          // 🌊 Inondations
  | "waste"          // 🗑️ Déchets
  | "traffic"        // 🚦 Signalisation
  | "water"          // 💧 Eau
  | "electricity"    // ⚡ Électricité
  | "infrastructure"; // 🏗️ Infrastructure
```

### ReportStatus

```typescript
type ReportStatus = 
  | "reported"       // 📋 Signalé
  | "pending"        // ⏳ En attente
  | "confirmed"      // ✅ Confirmé
  | "validated"      // ✅ Validé
  | "in_progress"    // 🔧 En cours
  | "resolved"       // ✅ Résolu
  | "rejected";      // ❌ Rejeté
```

### CATEGORY_LABELS

```typescript
const CATEGORY_LABELS: Record<ReportCategory, string> = {
  road: "Routes et chaussées",
  lighting: "Éclairage public",
  flood: "Inondations",
  waste: "Gestion des déchets",
  traffic: "Signalisation traffic",
  water: "Eau potable",
  electricity: "Électricité",
  infrastructure: "Infrastructure",
};
```

### STATUS_LABELS

```typescript
const STATUS_LABELS: Record<ReportStatus, string> = {
  reported: "Signalé",
  pending: "En attente",
  confirmed: "Confirmé",
  validated: "Validé",
  in_progress: "En cours",
  resolved: "Résolu",
  rejected: "Rejeté",
};
```

---

## 🔄 Workflow Complet

### Scénario 1 : Citoyen consulte les signalements

```
1. Citoyen accède à /signalements
   ↓
2. useReportsBackend charge tous les signalements
   ↓
3. Affichage dans une grid avec ReportCard
   ↓
4. Citoyen peut filtrer par :
   - Recherche textuelle
   - Catégorie
   - Statut
   ↓
5. Clic sur une carte → /signalements/:id
   ↓
6. Affichage du détail complet
```

---

### Scénario 2 : Citoyen consulte ses signalements

```
1. Citoyen connecté accède à /mes-signalements
   ↓
2. useReportsBackend charge tous les signalements
   ↓
3. Filtrage côté client : user_id === user.id
   ↓
4. Affichage en liste verticale
   ↓
5. Clic sur un signalement → /mes-signalements/:id
   ↓
6. Affichage du détail avec options :
   - Voir le statut
   - Modifier (titre, description, adresse)
   - Voir les votes et commentaires
```

---

### Scénario 3 : SuperAdmin gère les signalements

```
1. SuperAdmin accède à /superadmin/signalements
   ↓
2. Chargement des signalements avec token admin
   ↓
3. Filtrage par défaut : "En attente"
   ↓
4. Affichage en tableau avec colonnes détaillées
   ↓
5. Actions possibles :
   a) Cliquer "Valider" → status = "confirmed"
   b) Cliquer "Rejeter" → status = "rejected"
   c) Cliquer "Voir" → /superadmin/signalements/:id
   ↓
6. Sur la page de détail :
   - Voir toutes les informations
   - Voir les images
   - Voir la localisation GPS
   - Confirmer ou rejeter
   ↓
7. Après action :
   - Toast de confirmation
   - Rechargement des données
   - Ligne disparaît du filtre actuel
```

---

### Scénario 4 : Navigation depuis la Sidebar

```
1. SuperAdmin clique sur "Signalements" dans la sidebar
   ↓
2. Sous-menu disponible :
   - 📋 En attente → /superadmin/signalements?filter=pending
   - ✅ Validés → /superadmin/signalements?filter=validated
   ↓
3. La page lit le paramètre filter de l'URL
   ↓
4. Applique le filtrage automatiquement
   ↓
5. Affiche les signalements correspondants
```

---

## 📊 Mapping des Statuts

### Côté Frontend (Filtres)

| Filtre UI | Statuts Backend |
|-----------|-----------------|
| En attente | `reported`, `pending` |
| Validés | `confirmed`, `validated`, `resolved` |
| Rejetés | `rejected` |

### Côté Backend (Base de données)

| Statut | Signification | Couleur |
|--------|---------------|---------|
| `reported` | Nouveau signalement | 🟡 Jaune |
| `pending` | En attente de traitement | 🟡 Jaune |
| `confirmed` | Confirmé par l'admin | 🟢 Vert |
| `validated` | Validé | 🟢 Vert |
| `in_progress` | En cours de résolution | 🔵 Bleu |
| `resolved` | Résolu | 🟢 Émeraude |
| `rejected` | Rejeté | 🔴 Rouge |

---

## 🎨 Composants Réutilisables

### ReportCard

**Chemin :** `src/components/reports/ReportCard.tsx`

**Utilisation :** Page Signalements (Citoyen)

```typescript
<ReportCard report={report} />
```

**Affiche :**
- Image du signalement
- Titre et description
- Catégorie avec icône
- Ville et date
- Badge de statut
- Nombre de votes

---

### StatusBadge

**Chemin :** `src/components/reports/StatusBadge.tsx`

**Utilisation :** Toutes les pages de détail

```typescript
<StatusBadge status={report.status} />
```

**Rendu :**
- Badge coloré selon le statut
- Icône emoji
- Texte descriptif

---

### ScrollReveal & StaggerContainer

**Chemin :** `src/components/animations/ScrollReveal.tsx`

**Utilisation :** Animations d'entrée

```typescript
<ScrollReveal>
  <StaggerContainer>
    {reports.map(report => (
      <StaggerItem key={report.id}>
        <ReportCard report={report} />
      </StaggerItem>
    ))}
  </StaggerContainer>
</ScrollReveal>
```

---

## 🧪 Guide de Test

### Test Citoyen

```
1. Accéder à /signalements
   ✅ Voir la liste des signalements
   ✅ Filtrer par catégorie
   ✅ Filtrer par statut
   ✅ Rechercher par texte
   
2. Cliquer sur un signalement
   ✅ Voir le détail complet
   ✅ Voir les images
   
3. Se connecter et aller à /mes-signalements
   ✅ Voir uniquement ses signalements
   ✅ Compteur correct
   
4. Cliquer sur un signalement personnel
   ✅ Voir le détail
   ✅ Cliquer sur "Modifier"
   ✅ Changer le titre
   ✅ Sauvegarder
   ✅ Toast de confirmation
```

---

### Test SuperAdmin

```
1. Se connecter en SuperAdmin
   ✅ Accéder à /superadmin/signalements
   
2. Vérifier le tableau
   ✅ Colonnes complètes
   ✅ Filtre "En attente" par défaut
   ✅ Boutons Valider/Rejeter/Voir
   
3. Cliquer sur "Valider"
   ✅ Toast de succès
   ✅ Rechargement des données
   ✅ Ligne disparaît du filtre
   
4. Cliquer sur "Rejeter"
   ✅ Toast de succès
   ✅ Rechargement des données
   
5. Cliquer sur "Voir"
   ✅ Navigation vers le détail
   ✅ Voir toutes les informations
   ✅ Voir les images
   ✅ Voir la localisation GPS
   ✅ Boutons Confirmer/Rejeter
   
6. Tester les filtres depuis la sidebar
   ✅ En attente → pending
   ✅ Validés → confirmed/validated/resolved
```

---

## 📝 Résumé des Fichiers

| Fichier | Lignes | Rôle | Utilisateur |
|---------|--------|------|-------------|
| **Signalements.tsx** | 201 | Liste publique avec filtres | Citoyen |
| **superadmin/Signalements.tsx** | 413 | Gestion avec tableau | SuperAdmin |
| **superadmin/SignalementDetail.tsx** | 380 | Détail complet | SuperAdmin |
| **dashboard/MesSignalements.tsx** | 110 | Liste personnelle | Citoyen connecté |
| **dashboard/MonSignalementDetail.tsx** | 378 | Détail + modification | Citoyen connecté |

**Total :** 1,482 lignes de code

---

## 🚀 Hooks Utilisés

### useReportsBackend

```typescript
const { reports, loading, error } = useReportsBackend();
```

**Fonctionnalités :**
- Charge les signalements depuis le backend
- Gestion du loading state
- Cache avec React Query
- Auto-refresh

### useCitizenAuth

```typescript
const { user, isAuthenticated } = useCitizenAuth();
```

**Fonctionnalités :**
- Authentification citoyen
- Informations utilisateur
- Protection des routes

### useSuperAdminAuth

```typescript
const { token, signOut } = useSuperAdminAuth();
```

**Fonctionnalités :**
- Authentification SuperAdmin
- Token JWT
- Déconnexion

---

## ✅ Checklist de Fonctionnalités

### Citoyen
- [x] Voir tous les signalements
- [x] Filtrer par catégorie
- [x] Filtrer par statut
- [x] Recherche textuelle
- [x] Voir le détail d'un signalement
- [x] Voir ses propres signalements
- [x] Modifier ses signalements
- [x] Suivre le statut
- [x] Animations fluides
- [x] Responsive design

### SuperAdmin
- [x] Voir tous les signalements
- [x] Tableau détaillé
- [x] Filtrer par statut
- [x] Confirmer un signalement
- [x] Rejeter un signalement
- [x] Voir les détails complets
- [x] Voir les images
- [x] Voir la localisation GPS
- [x] Navigation depuis sidebar
- [x] Rechargement après action

---

**Document créé le 13 Avril 2026** 📅

**Dernière mise à jour :** 13 Avril 2026
