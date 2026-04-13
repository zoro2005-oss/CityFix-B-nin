# 🏛️ Structure Complète du Module SuperAdmin

## 📁 Architecture des Fichiers

```
src/pages/superadmin/
├── Login.tsx                    # Page de connexion SuperAdmin
├── Dashboard.tsx                # Tableau de bord principal
├── Signalements.tsx             # Gestion des signalements
├── Directeurs.tsx               # Gestion des agences de service
├── Utilisateurs.tsx             # Gestion des utilisateurs
├── Statistiques.tsx             # Statistiques et analytics
├── Citoyens.tsx                 # Gestion des citoyens
├── MunicipalAdmins.tsx          # Gestion des admins municipaux
├── Parametres.tsx               # Paramètres du système
├── DatabaseView.tsx             # Vue base de données
├── SignalementDetail.tsx        # Détail d'un signalement
└── DirecteurDetail.tsx          # Détail d'une agence
```

---

## 🗺️ Routes SuperAdmin

| Route | Composant | Description |
|-------|-----------|-------------|
| `/superadmin` | `Login.tsx` | Page de connexion |
| `/superadmin/login` | `Login.tsx` | Page de connexion (alias) |
| `/superadmin/dashboard` | `Dashboard.tsx` | Tableau de bord avec statistiques |
| `/superadmin/signalements` | `Signalements.tsx` | Liste et gestion des signalements |
| `/superadmin/signalements/:id` | `SignalementDetail.tsx` | Détail d'un signalement |
| `/superadmin/agences` | `Directeurs.tsx` | Gestion des agences de service |
| `/superadmin/agences/:id` | `DirecteurDetail.tsx` | Détail d'une agence |
| `/superadmin/utilisateurs` | `Utilisateurs.tsx` | Gestion des utilisateurs |
| `/superadmin/statistiques` | `Statistiques.tsx` | Statistiques avancées |
| `/superadmin/citoyens` | `Citoyens.tsx` | Gestion des citoyens |
| `/superadmin/municipal-admins` | `MunicipalAdmins.tsx` | Gestion des admins municipaux |
| `/superadmin/database` | `DatabaseView.tsx` | Vue directe de la base de données |
| `/superadmin/parametres` | `Parametres.tsx` | Paramètres système |

---

## 🔐 Authentification

### Hook Utilisé
```typescript
import { useSuperAdminAuth } from "@/hooks/useSuperAdminAuth";
```

### Provider
```typescript
<SuperAdminAuthProvider>
  {/* Routes protégées */}
</SuperAdminAuthProvider>
```

### Protection des Routes
```typescript
import SuperAdminRoute from "@/components/SuperAdminRoute";
```

---

## 📊 1. Dashboard.tsx

### Fonctionnalités
- 📈 **Statistiques en temps réel**
  - Total des signalements
  - Signalements en attente
  - Signalements résolus
  - Taux de résolution
  - Utilisateurs actifs
  - Agences actives

- 📊 **Graphiques**
  - Graphique en barres (signalements par catégorie)
  - Graphique circulaire (répartition par statut)
  - Graphique linéaire (évolution dans le temps)

- 🚀 **Actions rapides**
  - Voir tous les signalements
  - Voir les agences
  - Voir la base de données
  - Voir les statistiques

### Composants Utilisés
- `SuperAdminHeader`
- `Sidebar`
- `StatCard` (composant de carte statistique)
- `RotatingText` (texte animé)

---

## 📋 2. Signalements.tsx

### Interface des Données
```typescript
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
```

### Fonctionnalités
- ✅ **Tableau complet avec 10 colonnes**
  - Photo
  - Titre
  - Description
  - Catégorie
  - Ville
  - Quartier
  - Date
  - Auteur
  - Statut
  - Actions

- 🔍 **Filtrage par statut**
  - En attente (`reported` / `pending`)
  - Validés (`confirmed` / `validated` / `resolved`)
  - Rejetés (`rejected`)

- ⚡ **Actions**
  - Valider un signalement
  - Rejeter un signalement
  - Voir les détails

- 🎨 **Design**
  - Header de tableau bleu (`bg-primary`)
  - Lignes alternées (blanc / gris)
  - Hover interactif
  - Badges de statut colorés
  - Responsive avec scroll horizontal

### API Endpoints
```
GET    http://localhost:3001/reports
PUT    http://localhost:3001/admin/reports/:id/status
DELETE http://localhost:3001/admin/reports/:id
```

---

## 🏢 3. Directeurs.tsx (Agences de Service)

### Interface des Données
```typescript
interface AgencyRequest {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  category: string;
  commune: string;
  status: string;
  created_at: string;
  avatar_url?: string;
}
```

### Type de Filtre
```typescript
type FilterType = "pending" | "validated" | "rejected";
```

### Fonctionnalités
- ✅ **Tableau avec 9 colonnes**
  - Photo (avatar ou initiales)
  - Nom complet
  - Email
  - Téléphone
  - Catégorie
  - Commune
  - Date de demande
  - Statut
  - Actions

- 🔍 **Filtrage par statut**
  - En attente (`pending`)
  - Validés (`approved`)
  - Rejetés (`rejected`)

- ⚡ **Actions**
  - Approuver une agence
  - Rejeter une agence
  - Voir le profil détaillé

- 🎨 **Design**
  - Avatars avec initiales sur fond coloré
  - Badges de statut (jaune/vert/rouge)
  - Boutons avec icônes (UserCheck, UserX, Eye)
  - Lignes alternées
  - Hover effects
  - Responsive

### API Endpoints
```
GET  http://localhost:3001/admin/director-requests
POST http://localhost:3001/admin/director-requests/:id/approve
POST http://localhost:3001/admin/director-requests/:id/reject
```

### States
```typescript
const [requests, setRequests] = useState<AgencyRequest[]>([]);
const [loading, setLoading] = useState(true);
const [filter, setFilter] = useState<FilterType>("pending");
const [dropdownOpen, setDropdownOpen] = useState(false);
```

---

## 👥 4. Utilisateurs.tsx

### Fonctionnalités
- Liste complète des utilisateurs
- Gestion des rôles
- Activation/Désactivation de comptes
- Recherche et filtrage
- Détails des utilisateurs

---

## 📈 5. Statistiques.tsx

### Fonctionnalités
- Statistiques avancées
- Graphiques interactifs
- Filtres par période
- Export de données
- Métriques clés (KPI)

---

## 🧑‍🤝‍🧑 6. Citoyens.tsx

### Fonctionnalités
- Liste des citoyens inscrits
- Statistiques par citoyen
- Historique des signalements
- Gestion des comptes

---

## 🏛️ 7. MunicipalAdmins.tsx

### Fonctionnalités
- Gestion des administrateurs municipaux
- Attribution des rôles
- Permissions par commune
- Activation/Désactivation

---

## ⚙️ 8. Parametres.tsx

### Fonctionnalités
- Configuration générale
- Gestion des catégories
- Paramètres de notification
- Sécurité et authentification
- Sauvegarde et restauration

---

## 🗄️ 9. DatabaseView.tsx

### Fonctionnalités
- Vue directe des tables de la base de données
- Requêtes personnalisées
- Export de données
- Visualisation des relations

---

## 🔍 10. SignalementDetail.tsx

### Fonctionnalités
- Détails complets d'un signalement
- Photos et médias
- Historique des statuts
- Commentaires
- Actions admin (valider/rejeter)
- Localisation sur carte

---

## 🏢 11. DirecteurDetail.tsx

### Fonctionnalités
- Profil complet de l'agence
- Informations de contact
- Documents justificatifs
- Historique des demandes
- Statut et validations

---

## 🎨 Design System Utilisé

### Variables CSS
```css
--primary         /* Couleur principale (bleu) */
--primary-foreground  /* Texte sur fond primary */
--secondary       /* Couleur secondaire */
--secondary-foreground  /* Texte sur fond secondary */
--muted           /* Couleurs atténuées */
--muted-foreground  /* Texte atténué */
--card            /* Fond des cartes */
--background      /* Fond principal */
```

### Composants UI Récurrents
- `SuperAdminHeader` - Header de toutes les pages
- `Sidebar` - Menu latéral de navigation
- `StatCard` - Cartes de statistiques
- `Badge` - Badges de statut
- `Button` - Boutons stylisés
- Table - Tableaux de données

---

## 🔧 Hooks Utilisés

| Hook | Description |
|------|-------------|
| `useSuperAdminAuth()` | Gestion de l'authentification SuperAdmin |
| `useNavigate()` | Navigation entre les pages |
| `useState()` | Gestion des états locaux |
| `useEffect()` | Effets de bord (chargement API) |
| `useMemo()` | Mémoisation des calculs (filtrage) |

---

## 📡 Intégration API

### Configuration
```typescript
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";
```

### Headers
```typescript
headers: {
  "Authorization": `Bearer ${token}`,
  "Content-Type": "application/json"
}
```

### Gestion des Erreurs
```typescript
try {
  // Requête API
} catch {
  toast.error("Erreur de connexion au serveur");
}
```

---

## 🚀 Points Clés

1. **Séparation des Auth** : SuperAdmin et Citoyen ont des providers séparés
2. **Token** : Toujours via `useSuperAdminAuth()`, jamais localStorage direct
3. **Filtrage** : Système synchronisé entre Signalements et Agences
4. **Design** : Uniformisé avec variables CSS du design system
5. **Responsive** : Tous les tableaux sont responsive avec scroll horizontal
6. **Loading States** : Spinners et messages de chargement
7. **Empty States** : Messages quand aucun résultat

---

**Dernière mise à jour :** 26 Mars 2026
