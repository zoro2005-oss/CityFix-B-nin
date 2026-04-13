# 📁 Structure Détaillée du Projet Urban Benin 229 (CityFix) - VERSION ACTUALISÉE

**Dernière mise à jour**: Mars 2026  
**Version**: 1.0.0

## 🎯 Vue d'ensemble du projet

**Urban Benin 229** (nom de code: **CityFix**) est une plateforme web citoyenne permettant aux habitants du Bénin de signaler des problèmes urbains (routes, éclairage, inondations, etc.) et de suivre leur résolution par les autorités municipales.

### 🏗️ Architecture technique

- **Frontend**: React 18 + TypeScript + Vite 5
- **Backend**: Node.js + Express + MySQL
- **Base de données**: MySQL (via backend) + Supabase (optionnel)
- **UI Framework**: shadcn/ui + Tailwind CSS
- **State Management**: React Query (TanStack Query) v5
- **Routing**: React Router v6
- **Animations**: Framer Motion
- **Formulaires**: React Hook Form + Zod (validation)

---

## 📂 Arborescence complète avec explications détaillées

### 1️⃣ **Fichiers de configuration racine**

#### `package.json`
**Rôle**: Configuration du projet et gestion des dépendances

```json
{
  "name": "vite_react_shadcn_ts",
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",              // Lance le serveur de développement (port 8080)
    "build": "vite build",      // Compile pour la production
    "build:dev": "vite build --mode development",
    "lint": "eslint .",         // Vérification code
    "preview": "vite preview",  // Prévisualisation build
    "test": "vitest run"        // Exécute les tests
  },
  "dependencies": {
    "react": "^18.3.1",                     // Bibliothèque UI
    "react-dom": "^18.3.1",                 // DOM React
    "react-router-dom": "^6.30.1",          // Routing
    "@supabase/supabase-js": "^2.98.0",     // Client Supabase
    "@tanstack/react-query": "^5.83.0",     // Gestion état serveur
    "framer-motion": "^12.35.1",            // Animations
    "lucide-react": "^0.462.0",             // Icônes
    "leaflet": "^1.9.4",                    // Cartes
    "sonner": "^1.7.4",                     // Notifications
    "zod": "^3.25.76",                      // Validation schéma
    "react-hook-form": "^7.61.1",           // Formulaires
    "date-fns": "^3.6.0"                    // Dates
  }
}
```

**Explication**: 
- Contient TOUTES les dépendances du projet (68 packages)
- Définit les commandes npm disponibles
- Version du projet: 0.0.0 (développement)

---

#### `vite.config.ts`
**Rôle**: Configuration de l'outil de build Vite

```typescript
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",        // Écoute sur toutes les interfaces réseau
    port: 8080,        // Port du serveur de dev
    strictPort: true,  // Force le port 8080 (échoue si occupé)
  },
  plugins: [react()],  // Plugin React officiel (SWC)
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),  // Alias: @ → ./src
    },
  },
}));
```

**Explication**:
- Configure le serveur de développement (port 8080)
- Active le plugin React SWC (compilation rapide)
- Définit l'alias `@` pour imports (ex: `@/components/...`)

---

#### `.env`
**Rôle**: Variables d'environnement (NON commitées dans Git)

```env
VITE_SUPABASE_PROJECT_ID="awuegghwatkqkeqmbhqt"
VITE_SUPABASE_PUBLISHABLE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
VITE_SUPABASE_URL="https://awuegghwatkqkeqmbhqt.supabase.co"
VITE_API_URL="http://localhost:3001"
```

**Explication**:
- `VITE_` = variables accessibles dans le code frontend
- URLs et clés d'API pour Supabase (auth/base de données)
- URL du backend API (serveur Express sur port 3001)

---

#### `tsconfig.json`
**Rôle**: Configuration TypeScript

```json
{
  "compilerOptions": {
    "target": "ES2020",         // JavaScript cible
    "module": "ESNext",         // Système de modules
    "jsx": "react-jsx",         // JSX moderne
    "strict": true,             // Type checking strict
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]        // Alias @ → ./src
    }
  }
}
```

**Explication**:
- Active le mode strict (type checking complet)
- Configure les chemins d'imports (`@/` → `./src/`)
- Cible ES2020 pour compatibilité navigateurs modernes

---

#### `tailwind.config.ts`
**Rôle**: Configuration Tailwind CSS

```typescript
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: 'hsl(221, 83%, 53%)' },    // Bleu
        secondary: { DEFAULT: 'hsl(215, 27%, 47%)' },  // Bleu foncé
        success: { DEFAULT: 'hsl(142, 76%, 36%)' },    // Vert
        warning: { DEFAULT: 'hsl(38, 92%, 50%)' },     // Orange
        destructive: { DEFAULT: 'hsl(0, 84%, 60%)' },  // Rouge
      }
    },
  },
  plugins: [],
}
```

**Explication**:
- Définit les fichiers à scanner pour les classes CSS
- Personnalise le thème (couleurs, espacements, etc.)
- Utilisé par shadcn/ui pour les composants

---

### 2️⃣ **Dossier `/src` - Code source principal**

#### `src/main.tsx`
**Rôle**: Point d'entrée de l'application React

```typescript
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);
```

**Explication ligne par ligne**:
1. Importe la fonction `createRoot` de ReactDOM (React 18+)
2. Importe le composant principal `App`
3. Importe les styles globaux
4. Trouve l'élément `<div id="root">` dans HTML
5. Crée une "root" React et rend l'application dedans

**Flux d'exécution**:
```
index.html → main.tsx → App.tsx → Toutes les pages
```

---

#### `src/App.tsx`
**Rôle**: Composant racine + configuration du routing

**Structure actuelle (83 lignes)**:

```typescript
// Imports des dépendances
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import SuperAdminProtectedRoute from "@/components/SuperAdminRoute";

// Imports des pages (19 pages)
import Index from "./pages/Index";
import Signaler from "./pages/Signaler";
import Carte from "./pages/Carte";
import Dashboard from "./pages/Dashboard";
import Connexion from "./pages/Connexion";
import ReportDetail from "./pages/ReportDetail";
import Signalements from "./pages/Signalements";
import MesSignalements from "./pages/dashboard/MesSignalements";
import MonSignalementDetail from "./pages/dashboard/MonSignalementDetail";
import NotFound from "./pages/NotFound";

// Imports pages Super Admin (11 pages)
import SuperAdminLogin from "./pages/superadmin/Login";
import SuperAdminDashboard from "./pages/superadmin/Dashboard";
import SuperAdminSignalements from "./pages/superadmin/Signalements";
import SuperAdminDirecteurs from "./pages/superadmin/Directeurs";
import SuperAdminUtilisateurs from "./pages/superadmin/Utilisateurs";
import SuperAdminStatistiques from "./pages/superadmin/Statistiques";
import SuperAdminCitoyens from "./pages/superadmin/Citoyens";
import SuperAdminMunicipalAdmins from "./pages/superadmin/MunicipalAdmins";
import SuperAdminSignalementDetail from "./pages/superadmin/SignalementDetail";
import SuperAdminDirecteurDetail from "./pages/superadmin/DirecteurDetail";
import SuperAdminParametres from "./pages/superadmin/Parametres";

const queryClient = new QueryClient();  // Cache React Query

const App = () => (
  <QueryClientProvider client={queryClient}>  {/* #1: Provider React Query */}
    <BrowserRouter>                           {/* #2: Router */}
      <AuthProvider>                          {/* #3: Auth */}
        <TooltipProvider>                     {/* #4: Tooltips */}
          <Toaster />                         {/* #5: Toasts */}
          <Sonner />                          {/* #6: Notifications */}
          <Routes>
            {/* Routes publiques (10 routes) */}
            <Route path="/" element={<Index />} />
            <Route path="/signaler" element={<Signaler />} />
            <Route path="/carte" element={<Carte />} />
            <Route path="/signalements" element={<Signalements />} />
            <Route path="/mes-signalements" element={<MesSignalements />} />
            <Route path="/mes-signalements/:id" element={<MonSignalementDetail />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/connexion" element={<Connexion />} />
            <Route path="/signalements/:id" element={<ReportDetail />} />
            
            {/* Routes Super Admin (2 login + 10 protégées) */}
            <Route path="/superadmin" element={<SuperAdminLogin />} />
            <Route path="/super_admin" element={<SuperAdminLogin />} />
            <Route path="/superadmin/login" element={<SuperAdminLogin />} />
            <Route path="/super_admin/login" element={<SuperAdminLogin />} />
            
            {/* Routes protégées Super Admin */}
            <Route element={<SuperAdminProtectedRoute />}>
              <Route path="/superadmin/dashboard" element={<SuperAdminDashboard />} />
              <Route path="/superadmin/signalements" element={<SuperAdminSignalements />} />
              <Route path="/superadmin/signalements/:id" element={<SuperAdminSignalementDetail />} />
              <Route path="/superadmin/directeurs" element={<SuperAdminDirecteurs />} />
              <Route path="/superadmin/directeurs/:id" element={<SuperAdminDirecteurDetail />} />
              <Route path="/superadmin/utilisateurs" element={<SuperAdminUtilisateurs />} />
              <Route path="/superadmin/utilisateurs/citoyens" element={<SuperAdminCitoyens />} />
              <Route path="/superadmin/utilisateurs/municipal-admins" element={<SuperAdminMunicipalAdmins />} />
              <Route path="/superadmin/statistiques" element={<SuperAdminStatistiques />} />
              <Route path="/superadmin/parametres" element={<SuperAdminParametres />} />
            </Route>
            
            {/* 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </TooltipProvider>
      </AuthProvider>
    </BrowserRouter>
  </QueryClientProvider>
);

export default App;
```

**Providers (dans l'ordre)**:
1. **QueryClientProvider**: Rend accessible le client React Query (cache API)
2. **BrowserRouter**: Active le routing côté client
3. **AuthProvider**: Gère l'état d'authentification (user connecté/non)
4. **TooltipProvider**: Active les tooltips shadcn/ui
5. **Toaster/Sonner**: Systèmes de notifications (succès, erreur, etc.)

**Routes définies (24 routes au total)**:
- **Publiques (10)**: `/`, `/signaler`, `/carte`, `/signalements`, `/mes-signalements`, `/dashboard`, `/connexion`, etc.
- **Super Admin Login (4)**: `/superadmin`, `/super_admin`, `/superadmin/login`, `/super_admin/login`
- **Super Admin Protégées (10)**: `/superadmin/dashboard`, `/superadmin/signalements`, etc.

---

#### `src/index.css`
**Rôle**: Styles globaux + configuration Tailwind

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --primary: 221.2 83.2% 53.3%;
    /* ... autres variables CSS */
  }
}
```

**Explication**:
- `@tailwind base`: Styles de base (reset CSS)
- `@tailwind components`: Classes utilitaires personnalisées
- `@tailwind utilities`: Utilitaires Tailwind (m-4, p-2, text-lg, etc.)
- Définit les variables CSS pour le thème (couleurs, polices)

---

### 3️⃣ **Dossier `/src/pages` - Pages principales (18 pages)**

#### Pages Publiques (8 pages):

1. **`Index.tsx`** (Page d'accueil) - 12.8KB
   - Hero section avec RotatingText
   - StatsCards (compteurs)
   - Features (comment ça marche)
   - Signalements récents (appel API)
   - Testimonials
   - FAQ
   - CTA (call-to-action)

2. **`Signaler.tsx`** (Formulaire de signalement) - 0.4KB
   - Wrapper avec Layout
   - Délègue à ReportForm component

3. **`Carte.tsx`** (Carte interactive) - 6.7KB
   - MapView component (Leaflet)
   - Marqueurs par catégorie
   - Filtrage par ville

4. **`Signalements.tsx`** (Liste des signalements) - 8.4KB
   - Liste complète avec filtres
   - Recherche
   - Pagination

5. **`Dashboard.tsx`** (Tableau de bord) - 22.1KB
   - Redirige selon le rôle (citizen/admin/super_admin)
   - Dashboard citoyen ou admin municipal

6. **`Connexion.tsx`** (Login/Signup) - 21.1KB
   - Deux onglets: Connexion / Inscription
   - Formulaire email + mot de passe
   - Authentification backend JWT

7. **`ReportDetail.tsx`** (Détail signalement) - 7.7KB
   - Photo en grand
   - Titre + description + statut
   - Localisation GPS
   - Lecteur audio (si présent)
   - Commentaires
   - Votes (👍)
   - Partage

8. **`NotFound.tsx`** (404) - 0.7KB
   - Page non trouvée
   - Lien vers accueil

---

#### Dashboard Citoyen (5 sous-pages):

1. **`dashboard/MesSignalements.tsx`**
   - Liste de MES signalements
   - Statut de chaque signalement

2. **`dashboard/MonSignalementDetail.tsx`**
   - Détail d'un signalement personnel
   - Historique commentaires

3. **`dashboard/MonProfil.tsx`**
   - Informations personnelles
   - Modification profil

4. **`dashboard/Parametres.tsx`**
   - Paramètres compte
   - Préférences

5. **`dashboard/AideSupport.tsx`**
   - FAQ
   - Contact support

---

#### Super Admin (11 pages - Section administrative):

1. **`superadmin/Login.tsx`** (Login Super Admin) - ~6KB
   - Formulaire connexion sécurisé
   - Thème bleu (confiance, sécurité)
   - Vérification rôle super_admin
   - Redirection automatique

2. **`superadmin/Dashboard.tsx`** (Tableau de bord) - ~7KB
   - Statistiques générales
   - Graphiques (Recharts)
   - KPIs: Total signalements, votes, utilisateurs

3. **`superadmin/Signalements.tsx`** (Gestion signalements) - ~9KB
   - Tous les signalements
   - Filtres avancés
   - Actions: Modifier statut, Supprimer

4. **`superadmin/SignalementDetail.tsx`** (Détail complet) - ~11KB
   - Vue complète admin
   - Historique actions
   - Commentaires admin

5. **`superadmin/Directeurs.tsx`** (Gestion directeurs) - ~8KB
   - Liste directeurs municipaux
   - Création/moderation
   - Assignation villes

6. **`superadmin/DirecteurDetail.tsx`** (Profil directeur) - ~10KB
   - Détails directeur
   - Statistiques par ville
   - Actions administratives

7. **`superadmin/Utilisateurs.tsx`** (Gestion utilisateurs) - ~15KB
   - Tous utilisateurs (citoyens + admins)
   - Rôles et permissions
   - Suspension/bannissement

8. **`superadmin/Citoyens.tsx`** (Liste citoyens) - ~6KB
   - Filter: citoyens uniquement
   - Leurs signalements
   - Activité

9. **`superadmin/MunicipalAdmins.tsx`** (Admins municipaux) - ~6KB
   - Admins par ville
   - Permissions municipales
   - Statistiques

10. **`superadmin/Statistiques.tsx`** (Analytics) - ~7KB
    - Graphiques avancés
    - Tendances
    - Export données

11. **`superadmin/Parametres.tsx`** (Configuration) - ~9KB
    - Paramètres plateforme
    - Catégories
    - Villes actives

---

### 4️⃣ **Dossier `/src/components` - Composants réutilisables**

#### Components Layout (6 items):

1. **`layout/Layout.tsx`**
   - Structure commune (header + footer + nav)
   - Wrapper toutes les pages

2. **`layout/Header.tsx`**
   - Logo
   - Navigation desktop
   - Bouton connexion/déconnexion

3. **`layout/Footer.tsx`**
   - Liens légaux
   - Réseaux sociaux
   - Copyright

4. **`layout/BottomNav.tsx`**
   - Navigation mobile (bottom bar)
   - Icônes (5 items max)

5. **`layout/SuperAdminSidebar.tsx`**
   - Menu latéral Super Admin
   - Thème bleu
   - Navigation verticale

6. **`dashboard/DashboardSidebar.tsx`**
   - Menu dashboard citoyen
   - Sections: Profil, Signalements, Paramètres

---

#### Components Reports (4 items):

1. **`reports/ReportCard.tsx`**
   - Carte de signalement
   - Image + titre + description
   - Badge statut
   - Compteur votes/commentaires
   - Cliqueable → détail

2. **`reports/ReportForm.tsx`**
   - Formulaire complet
   - Champs: titre, description, catégorie
   - Upload image (optionnel)
   - Enregistrement audio (optionnel)
   - Localisation (carte)
   - Validation Zod

3. **`reports/StatsCards.tsx`**
   - 3 cartes statistiques
   - Total signalements
   - Utilisateurs actifs
   - Villes couvertes

4. **`reports/StatusBadge.tsx`**
   - Badge coloré par statut
   - Signalé (bleu), En cours (orange), Résolu (vert), Rejeté (rouge)

---

#### Components Comments (3 items):

1. **`comments/CommentItem.tsx`**
   - Affichage commentaire unique
   - Auteur + date + contenu
   - Badge admin si nécessaire

2. **`comments/CommentsList.tsx`**
   - Liste commentaires
   - Appel API hooks
   - Tri par date

3. **`comments/CommentForm.tsx`**
   - Formulaire ajout commentaire
   - Validation (1-1000 caractères)
   - Bouton envoyer

---

#### Components Map (2 items):

1. **`map/MapView.tsx`**
   - Carte Leaflet interactive
   - Centre: Bénin (6.4969, 2.6289)
   - Marqueurs par signalement
   - Popup au clic

2. **`map/LocationPickerMap.tsx`**
   - Sélecteur de position
   - Drag & drop marker
   - Retourne: lat, lng, address, city

---

#### Components UI (50+ composants shadcn/ui):

Tous dans `src/components/ui/`:
- `accordion.tsx` - Accordéons
- `alert-dialog.tsx` - Dialogues d'alerte
- `alert.tsx` - Alertes
- `avatar.tsx` - Avatars
- `badge.tsx` - Badges
- `button.tsx` - Boutons (5 variants)
- `card.tsx` - Cartes
- `chart.tsx` - Graphiques (Recharts)
- `checkbox.tsx` - Cases à cocher
- `dialog.tsx` - Modales
- `dropdown-menu.tsx` - Menus déroulants
- `form.tsx` - Formulaires (React Hook Form)
- `input.tsx` - Champs texte
- `label.tsx` - Labels
- `select.tsx` - Selects
- `separator.tsx` - Séparateurs
- `sheet.tsx` - Sheets (mobile)
- `sidebar.tsx` - Sidebars
- `skeleton.tsx` - Loading skeletons
- `slider.tsx` - Sliders
- `switch.tsx` - Switches
- `table.tsx` - Tableaux
- `tabs.tsx` - Onglets
- `textarea.tsx` - Zones de texte
- `toast.tsx` - Notifications
- `tooltip.tsx` - Infobulles
- ... et 30+ autres

---

#### Components Super Admin (2 items):

1. **`superadmin/StatCard.tsx`**
   - Carte statistique
   - Icône + valeur + label
   - Thème bleu

2. **`superadmin/SuperAdminHeader.tsx`**
   - Header spécifique Super Admin
   - Logo + navigation
   - Déconnexion

---

#### Components Routes (2 items):

1. **`ProtectedRoute.tsx`**
   - Route protégée générale
   - Vérifie authentification
   - Redirige vers /connexion si non connecté

2. **`SuperAdminRoute.tsx`**
   - Protection spéciale Super Admin
   - Vérifie rôle `super_admin`
   - Redirige vers /superadmin si non autorisé

3. **`SessionConflictDetector.tsx`**
   - Détection sessions multiples
   - Avertissement si conflit

---

#### Components Animations (2 items):

1. **`animations/RotatingText.tsx`**
   - Texte rotatif (animation)
   - Utilisé dans Hero section
   - Framer Motion

2. **`animations/ScrollReveal.tsx`**
   - Animation au scroll
   - Apparition progressive
   - Délais configurables

---

#### Components NavLink (1 item):

1. **`NavLink.tsx`**
   - Lien de navigation
   - Style actif/inactif
   - Responsive

---

### 5️⃣ **Dossier `/src/hooks` - Hooks personnalisés (8 hooks)**

#### **`useAuth.tsx`** (Authentification unifiée) - 6.8KB

**Rôle**: Gestion centrale de l'authentification (JWT + Backend MySQL)

**Types exportés**:
```typescript
export type UserRole = "citizen" | "municipal_admin" | "super_admin";

export interface User {
  id: string;
  email: string;
  full_name?: string;
  role?: UserRole;
  phone?: string;
  city?: string;
}
```

**Contexte AuthContextType**:
```typescript
interface AuthContextType {
  user: User | null;
  role: UserRole | null;
  token: string | null;
  loading: boolean;
  signIn: (email, password) => Promise<{ error }>;
  signUp: (email, password, fullName) => Promise<{ error }>;
  signOut: () => void;
  isSuperAdmin: () => boolean;
  isCitizen: () => boolean;
}
```

**Fonctions principales**:
- `signIn()`: Connexion backend JWT
- `signUp()`: Inscription avec création profil
- `signOut()`: Déconnexion + cleanup localStorage
- `isSuperAdmin()`: Vérifie rôle
- `isCitizen()`: Vérifie rôle citizen

**Provider AuthProvider**:
- Lit localStorage synchrone (évite flash)
- Gère sessions (token, user, role)
- Redirige après connexion selon rôle

**Hook personnalisé**:
```typescript
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
```

**Utilisation**:
```typescript
const { user, role, token, signIn, signOut } = useAuth();
```

---

#### **`useReportsBackend.ts`** (Récupération signalements) - 1.7KB

**Rôle**: Fetch des signalements depuis backend MySQL

```typescript
export function useReportsBackend() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchReports = async () => {
    try {
      const response = await fetch(`${API_URL}/reports`);
      const data = await response.json();
      setReports(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  return { reports, loading, refetch: fetchReports };
}
```

**Utilisation**:
```typescript
const { reports, loading, refetch } = useReportsBackend();
```

---

#### **`useVote.ts`** (Gestion des votes) - 1.5KB

**Rôle**: Voter pour un signalement (Supabase)

```typescript
export function useVote(reportId: string) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Vérifier si déjà voté
  const { data: hasVoted = false } = useQuery({
    queryKey: ["vote", reportId, user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { count } = await supabase
        .from("votes")
        .select("*", { count: "exact", head: true })
        .eq("report_id", reportId)
        .eq("user_id", user!.id);
      return (count ?? 0) > 0;
    },
  });

  // Toggle vote
  const toggle = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Non connecté");
      if (hasVoted) {
        await supabase.from("votes").delete().eq("report_id", reportId).eq("user_id", user.id);
      } else {
        await supabase.from("votes").insert({ report_id: reportId, user_id: user.id });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vote", reportId] });
      queryClient.invalidateQueries({ queryKey: ["reports"] });
    },
    onError: () => toast.error("Erreur lors du vote"),
  });

  return { hasVoted, toggleVote: toggle.mutate, isLoading: toggle.isPending };
}
```

**Utilisation**:
```typescript
const { hasVoted, toggleVote, isLoading } = useVote(report.id);
```

---

#### **`useComments.ts`** (Gestion commentaires) - 3.2KB

**Rôle**: CRUD complet des commentaires (API backend)

```typescript
export function useComments(reportId: string) {
  const { token } = useAuth();
  const queryClient = useQueryClient();

  // Fetch comments
  const { data: comments = [], isLoading } = useQuery({
    queryKey: ["comments", reportId],
    queryFn: async () => {
      const response = await fetch(`http://localhost:3001/reports/${reportId}/comments`, {
        headers: { "Authorization": `Bearer ${token}` },
      });
      return response.json();
    },
  });

  // Add comment
  const addComment = useMutation({
    mutationFn: async (content: string) => {
      const response = await fetch(`http://localhost:3001/reports/${reportId}/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ content }),
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", reportId] });
      toast.success("Commentaire ajouté");
    },
  });

  // Delete comment
  const deleteComment = useMutation({
    mutationFn: async (commentId: string) => {
      await fetch(`http://localhost:3001/comments/${commentId}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", reportId] });
      toast.success("Commentaire supprimé");
    },
  });

  return { comments, isLoading, addComment, deleteComment };
}
```

**Utilisation**:
```typescript
const { comments, isLoading, addComment, deleteComment } = useComments(reportId);
```

---

#### **`useReports.ts`** (Hook alternatif) - 1.8KB

**Rôle**: Version simplifiée de useReportsBackend

---

#### **`useSuperAdminAuth.tsx`** (Auth Super Admin) - 1.9KB

**Rôle**: Hook spécialisé pour authentication Super Admin

---

#### **`use-toast.ts`** (Notifications) - 3.8KB

**Rôle**: Helper pour notifications toast (shadcn/ui)

---

#### **`use-mobile.tsx`** (Détection mobile) - 0.6KB

**Rôle**: Détecte si appareil mobile (pour BottomNav)

---

### 6️⃣ **Dossier `/src/types` - Types TypeScript**

#### `src/types/report.ts`
**Rôle**: Définition des types pour les signalements

```typescript
// Catégories (8 categories)
export type ReportCategory =
  | "road"        // 🛣️ Routes dégradées
  | "lighting"    // 💡 Lampadaires cassés
  | "flood"       // 🌊 Inondations
  | "waste"       // 🗑️ Déchets
  | "traffic"     // 🚦 Feux de signalisation
  | "water"       // 💧 Problèmes d'eau
  | "electricity" // ⚡ Électricité
  | "infrastructure"; // 🏗️ Infrastructures

// Statuts (4 statuts)
export type ReportStatus = 
  | "reported"    // Signalé
  | "in_progress" // En cours
  | "resolved"    // Résolu
  | "rejected";   // Rejeté

// Interface Report
export interface Report {
  id: string;
  title: string;
  description: string;
  category: ReportCategory;
  status: ReportStatus;
  imageUrl?: string;       // Optionnel
  audioUrl?: string;       // Optionnel
  latitude: number;
  longitude: number;
  city: string;
  address: string;
  votes: number;
  commentsCount: number;
  createdAt: string;
  authorName: string;
  authorAvatar?: string;
}

// Labels pour affichage
export const CATEGORY_LABELS: Record<ReportCategory, string> = {
  road: "Routes dégradées",
  lighting: "Lampadaires cassés",
  flood: "Inondations",
  waste: "Déchets",
  traffic: "Feux de signalisation",
  water: "Problèmes d'eau",
  electricity: "Électricité",
  infrastructure: "Infrastructures",
};

// Icônes emoji
export const CATEGORY_ICONS: Record<ReportCategory, string> = {
  road: "🛣️",
  lighting: "💡",
  flood: "🌊",
  waste: "🗑️",
  traffic: "🚦",
  water: "💧",
  electricity: "⚡",
  infrastructure: "🏗️",
};

// Labels de statut
export const STATUS_LABELS: Record<ReportStatus, string> = {
  reported: "Signalé",
  in_progress: "En cours",
  resolved: "Résolu",
  rejected: "Rejeté",
};
```

---

### 7️⃣ **Dossier `/src/data` - Données statiques**

#### `src/data/beninCities.ts`
**Rôle**: Liste des villes du Bénin

```typescript
export const beninCities = [
  { name: "Cotonou", department: "Littoral", population: 679012 },
  { name: "Porto-Novo", department: "Ouémé", population: 264320 },
  { name: "Parakou", department: "Borgou", population: 255478 },
  { name: "Abomey-Calavi", department: "Atlantique", population: 118546 },
  // ... autres villes
];
```

---

#### `src/data/beninLocations.ts`
**Rôle**: Lieux spécifiques (coordonnées GPS)

```typescript
export const beninLocations = [
  {
    name: "Mairie de Cotonou",
    latitude: 6.3689,
    longitude: 2.4183,
    city: "Cotonou"
  },
  {
    name: "Aéroport de Cotonou",
    latitude: 6.3572,
    longitude: 2.3844,
    city: "Cotonou"
  },
  // ...
];
```

---

#### `src/data/mockReports.ts`
**Rôle**: Fausses données (développement/testing)

---

### 8️⃣ **Dossier `/src/integrations` - Clients API**

#### `src/integrations/supabase/client.ts`
**Rôle**: Configuration client Supabase

```typescript
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
  }
});
```

**Utilisation**:
```typescript
import { supabase } from "@/integrations/supabase/client";

// Requête SQL
const { data } = await supabase.from('reports').select('*');

// Auth
await supabase.auth.signUp({ email, password });
```

---

#### `src/integrations/api/client.ts`
**Rôle**: Fonctions utilitaires pour appels API backend

```typescript
const API_URL = import.meta.env.VITE_API_URL;

export const api = {
  getReports: async () => {
    const res = await fetch(`${API_URL}/reports`);
    return res.json();
  },
  
  createReport: async (token, formData) => {
    const res = await fetch(`${API_URL}/reports`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: formData,
    });
    return res.json();
  },
};
```

---

### 9️⃣ **Dossier `/src/lib` - Utilitaires**

#### `src/lib/utils.ts`
**Rôle**: Fonctions utilitaires (classnames, format dates, etc.)

```typescript
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

---

#### `src/lib/storageKeys.ts`
**Rôle**: Constantes pour localStorage

```typescript
export const STORAGE_KEYS = {
  TOKEN: 'token',
  USER: 'user',
  ROLE: 'role',
};
```

---

### 🔟 **Dossier `/src/utils` - Helpers**

#### `src/utils/sessionManager.ts`
**Rôle**: Gestion des sessions (conflits, cleanup)

---

### 1️⃣1️⃣ **Dossier `/server` - Backend Node.js**

#### `server/server.js`
**Rôle**: Serveur API Express + MySQL

**Structure principale**:

```javascript
import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());              // Autoriser requêtes frontend
app.use(express.json());      // Parser JSON
app.use(multer().array('files'));  // Upload fichiers

// Pool MySQL
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// ============================================================
// MIDDLEWARE D'AUTHENTIFICATION
// ============================================================
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];  // "Bearer TOKEN"
  
  if (!token) return res.status(401).json({ error: 'Token requis' });
  
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Token invalide' });
    req.user = user;
    next();
  });
};

// ============================================================
// ROUTES PUBLIQUES
// ============================================================

// Health check
app.get('/health', (req, res) => {
  res.json({ status: '✅ Backend is running' });
});

// ============================================================
// AUTHENTIFICATION - INSCRIPTION
// ============================================================
app.post('/auth/signup', async (req, res) => {
  try {
    const { email, password, full_name } = req.body;
    
    // Validation
    if (!email || !password || !full_name) {
      return res.status(400).json({ error: 'Champs requis manquants' });
    }
    
    const connection = await pool.getConnection();
    
    // Vérifier si email existe déjà
    const [existingUser] = await connection.query(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );
    
    if (existingUser.length > 0) {
      return res.status(400).json({ error: 'Email déjà utilisé' });
    }
    
    // Hasher mot de passe
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Créer utilisateur
    const userId = uuidv4();
    await connection.query(
      'INSERT INTO users (id, email, password_hash) VALUES (?, ?, ?)',
      [userId, email, hashedPassword]
    );
    
    // Créer profil
    await connection.query(
      'INSERT INTO profiles (id, user_id, full_name) VALUES (?, ?, ?)',
      [uuidv4(), userId, full_name]
    );
    
    // Assigner rôle citizen
    await connection.query(
      'INSERT INTO user_roles (id, user_id, role) VALUES (?, ?, ?)',
      [uuidv4(), userId, 'citizen']
    );
    
    // Créer JWT token
    const token = jwt.sign(
      { id: userId, email: email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    
    await connection.release();
    
    res.status(201).json({
      success: true,
      token: token,
      user: { id: userId, email, full_name }
    });
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// AUTHENTIFICATION - CONNEXION
// ============================================================
app.post('/auth/signin', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const connection = await pool.getConnection();
    
    // Trouver utilisateur
    const [users] = await connection.query(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
    
    if (users.length === 0) {
      return res.status(401).json({ error: 'Email/mot de passe incorrect' });
    }
    
    const user = users[0];
    
    // Vérifier mot de passe
    const validPassword = await bcrypt.compare(password, user.password_hash);
    
    if (!validPassword) {
      return res.status(401).json({ error: 'Email/mot de passe incorrect' });
    }
    
    // Créer JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    
    await connection.release();
    
    res.json({
      success: true,
      token: token,
      user: { id: user.id, email: user.email }
    });
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// SIGNALEMENTS - Créer
// ============================================================
app.post('/reports', authenticateToken, async (req, res) => {
  try {
    const {
      title, description, category, address, city,
      latitude, longitude, image_url, audio_url
    } = req.body;
    
    const connection = await pool.getConnection();
    const reportId = uuidv4();
    
    // Insérer signalement
    await connection.query(
      `INSERT INTO reports (
        id, user_id, title, description, category, status,
        address, city, latitude, longitude, image_url, audio_url
      ) VALUES (?, ?, ?, ?, ?, 'reported', ?, ?, ?, ?, ?, ?)`,
      [reportId, req.user.id, title, description, category, 
       address, city, latitude, longitude, image_url, audio_url]
    );
    
    await connection.release();
    
    res.status(201).json({
      success: true,
      message: 'Signalement créé',
      reportId: reportId
    });
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// SIGNALEMENTS - Récupérer tous
// ============================================================
app.get('/reports', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    
    const [reports] = await connection.query(
      'SELECT * FROM reports ORDER BY created_at DESC'
    );
    
    await connection.release();
    
    res.json(reports);
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// COMMENTAIRES - Récupérer
// ============================================================
app.get('/reports/:reportId/comments', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    
    const [comments] = await connection.query(
      `SELECT c.*, p.full_name as author_name
       FROM comments c
       JOIN profiles p ON c.user_id = p.user_id
       WHERE c.report_id = ?
       ORDER BY c.created_at ASC`,
      [req.params.reportId]
    );
    
    await connection.release();
    
    res.json(comments);
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// Démarrer le serveur
// ============================================================
app.listen(PORT, () => {
  console.log(`🚀 Backend running on http://localhost:${PORT}`);
});
```

**Routes API principales**:

| Méthode | Endpoint | Description | Auth requis |
|---------|----------|-------------|-------------|
| POST | `/auth/signup` | Inscription | Non |
| POST | `/auth/signin` | Connexion | Non |
| GET | `/reports` | Tous signalements | Non |
| POST | `/reports` | Créer signalement | ✅ Oui |
| GET | `/reports/:id` | Détail signalement | Non |
| GET | `/reports/:id/comments` | Commentaires | Non |
| POST | `/reports/:id/comments` | Ajouter commentaire | ✅ Oui |
| DELETE | `/comments/:id` | Supprimer commentaire | ✅ Oui |
| POST | `/reports/:id/vote` | Voter | ✅ Oui |
| DELETE | `/reports/:id/vote` | Retirer vote | ✅ Oui |
| GET | `/users/profile` | Profil utilisateur | ✅ Oui |
| PUT | `/users/profile` | Modifier profil | ✅ Oui |

---

### 1️⃣2️⃣ **Dossier `/server/config` - Configuration Backend**

#### `server/config/database.ts`
**Rôle**: Configuration connexion MySQL

```typescript
import mysql from 'mysql2/promise';

export const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'cityfix_benin',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});
```

---

### 1️⃣3️⃣ **Dossier `/server/middleware` - Middlewares**

#### `server/middleware/authorizeRole.ts`
**Rôle**: Vérifie les rôles (RBAC)

```typescript
export const authorizeRole = (...roles: string[]) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Non authentifié' });
    }
    
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }
    
    next();
  };
};
```

---

### 1️⃣4️⃣ **Fichiers SQL - Base de données**

#### `setup_superadmin.sql`
**Rôle**: Script de création du super admin

```sql
-- Créer table users
CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  email_verified BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Créer table profiles
CREATE TABLE profiles (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) UNIQUE NOT NULL,
  full_name VARCHAR(255),
  phone VARCHAR(20),
  city VARCHAR(100),
  avatar_url TEXT,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Créer table user_roles
CREATE TABLE user_roles (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  role ENUM('citizen', 'municipal_admin', 'super_admin') NOT NULL,
  city VARCHAR(100),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Créer table reports
CREATE TABLE reports (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  category ENUM('road', 'lighting', 'flood', 'waste', 'traffic', 'water', 'electricity', 'infrastructure') NOT NULL,
  status ENUM('reported', 'in_progress', 'resolved', 'rejected') DEFAULT 'reported',
  address VARCHAR(255),
  city VARCHAR(100),
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  image_url TEXT,
  audio_url TEXT,
  votes_count INT DEFAULT 0,
  comments_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Créer table comments
CREATE TABLE comments (
  id VARCHAR(36) PRIMARY KEY,
  report_id VARCHAR(36) NOT NULL,
  user_id VARCHAR(36) NOT NULL,
  content TEXT NOT NULL,
  is_admin_comment BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (report_id) REFERENCES reports(id),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Créer table votes
CREATE TABLE votes (
  id VARCHAR(36) PRIMARY KEY,
  report_id VARCHAR(36) NOT NULL,
  user_id VARCHAR(36) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (report_id) REFERENCES reports(id),
  FOREIGN KEY (user_id) REFERENCES users(id),
  UNIQUE KEY unique_vote (report_id, user_id)
);

-- Insérer super admin
INSERT INTO users (id, email, password_hash, email_verified, is_active)
VALUES ('super-admin-id', 'admin@cityfix.bj', '$2a$10$hashed_password', TRUE, TRUE);

INSERT INTO user_roles (id, user_id, role)
VALUES ('role-id', 'super-admin-id', 'super_admin');
```

---

### 1️⃣5️⃣ **Dossier `/src/test` - Tests**

#### `src/test/setup.ts`
**Rôle**: Configuration des tests (Vitest)

---

#### `src/test/example.test.ts`
**Rôle**: Exemple de test unitaire

```typescript
import { describe, it, expect } from 'vitest';

describe('Example', () => {
  it('should pass', () => {
    expect(1 + 1).toBe(2);
  });
});
```

---

## 🔄 Flux de données complet

### Exemple: Création d'un signalement

```
1. Utilisateur remplit formulaire (/signaler)
   ↓
2. ReportForm.tsx collecte données + image + audio
   ↓
3. Hook useReportsBackend.createReport() appelé
   ↓
4. API POST http://localhost:3001/reports
   Headers: Authorization: Bearer TOKEN
   Body: FormData (titre, description, category, image, audio)
   ↓
5. server.js route POST /reports
   - Vérifie token JWT (authenticateToken middleware)
   - Décode FormData
   - Convertit image/audio en Base64
   - INSERT INTO reports (...)
   ↓
6. MySQL sauvegarde données
   ↓
7. Response: { success: true, report: {...} }
   ↓
8. Frontend reçoit réponse
   ↓
9. Redirection vers /signalements/:id
   ↓
10. Toast notification: "Signalement créé avec succès !"
```

---

## 🎨 Système de design

### Couleurs (Tailwind)

```typescript
// tailwind.config.ts
theme: {
  extend: {
    colors: {
      primary: {
        DEFAULT: 'hsl(221, 83%, 53%)',  // Bleu (#2563EB)
        foreground: 'hsl(210, 40%, 98%)'
      },
      secondary: {
        DEFAULT: 'hsl(215, 27%, 47%)',  // Bleu foncé
        foreground: 'hsl(210, 40%, 98%)'
      },
      success: {
        DEFAULT: 'hsl(142, 76%, 36%)',  // Vert (#16A34A)
        foreground: 'hsl(355.7, 100%, 97%)'
      },
      warning: {
        DEFAULT: 'hsl(38, 92%, 50%)',   // Orange (#F59E0B)
        foreground: 'hsl(48, 96%, 89%)'
      },
      destructive: {
        DEFAULT: 'hsl(0, 84%, 60%)',    // Rouge (#EF4444)
        foreground: 'hsl(210, 40%, 98%)'
      }
    }
  }
}
```

---

## 📊 Statistiques du projet (ACTUELLES)

### Frontend:
- **Pages totales**: 18 pages
  - Publiques: 8
  - Dashboard citoyen: 5
  - Super Admin: 11
- **Composants**: 70+ composants
  - UI (shadcn): 50+
  - Layout: 6
  - Reports: 4
  - Comments: 3
  - Maps: 2
  - Super Admin: 2
  - Routes: 3
  - Animations: 2
- **Hooks personnalisés**: 8 hooks
- **Routes**: 24 routes
- **Dépendances**: 68 packages

### Backend:
- **Serveur**: Express.js
- **Base de données**: MySQL
- **Routes API**: 12 endpoints
- **Middlewares**: 2 (auth + role)

---

## 🚀 Guide de démarrage

### 1. Installation

```bash
# Installer dépendances frontend
npm install

# Installer dépendances backend
cd server
npm install
```

### 2. Configuration

```bash
# Copier .env.example vers .env
cp .env.example .env

# Éditer .env avec vos clés
VITE_SUPABASE_URL="votre_url"
VITE_SUPABASE_KEY="votre_cle"
```

### 3. Base de données

```bash
# Exécuter script SQL
mysql -u root -p urban_benin < setup_superadmin.sql
```

### 4. Lancement

```bash
# Terminal 1: Backend
cd server
npm run dev

# Terminal 2: Frontend
npm run dev
```

### 5. Accès

- Frontend: http://localhost:8080
- Backend: http://localhost:3001/health
- Super Admin: http://localhost:8080/superadmin ou http://localhost:8080/super_admin

---

## 💡 Concepts clés

### 1. Authentification JWT

```typescript
// 1. Login
POST /auth/signin
Body: { email, password }

// 2. Serveur vérifie password
const valid = await bcrypt.compare(password, hash);

// 3. Si OK, crée token JWT
const token = jwt.sign(
  { id: userId, email },
  SECRET_KEY,
  { expiresIn: '7d' }
);

// 4. Frontend stocke token
localStorage.setItem('token', token);
localStorage.setItem('user', JSON.stringify(user));
localStorage.setItem('role', role);

// 5. Requêtes suivantes
fetch('/reports', {
  headers: { 'Authorization': `Bearer ${token}` }
});

// 6. Middleware vérifie token
jwt.verify(token, SECRET_KEY, (err, user) => {
  req.user = user;  // Injecté dans requête
  next();
});
```

### 2. Gestion état avec React Query

```typescript
// Hook personnalisé
export function useReportsBackend() {
  const [reports, setReports] = useState([]);
  
  const fetchReports = async () => {
    const data = await api.getReports();
    setReports(data);
  };
  
  useEffect(() => {
    fetchReports();
  }, []);
  
  return { reports, loading, error };
}

// Utilisation
function Index() {
  const { reports } = useReportsBackend();
  
  return (
    <div>
      {reports.map(r => <ReportCard report={r} />)}
    </div>
  );
}
```

### 3. Composants contrôlés

```typescript
// Input contrôlé
function Form() {
  const [value, setValue] = useState('');
  
  return (
    <Input 
      value={value}
      onChange={e => setValue(e.target.value)}
    />
  );
}

// Formulaire contrôlé
function ReportForm() {
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  
  const handleSubmit = async () => {
    await api.createReport({ title, description: desc });
  };
  
  return (
    <form onSubmit={handleSubmit}>
      <Input value={title} onChange={e => setTitle(e.target.value)} />
      <Textarea value={desc} onChange={e => setDesc(e.target.value)} />
      <Button type="submit">Envoyer</Button>
    </form>
  );
}
```

---

## 📝 Résumé final

Ce projet est une **plateforme civique complète** avec:

✅ **Frontend moderne**: React 18 + TypeScript + Vite 5  
✅ **Backend robuste**: Node.js + Express + MySQL  
✅ **Authentification**: JWT avec rôles (citoyen, admin municipal, super admin)  
✅ **Fonctionnalités riches**: Signalements, votes, commentaires, audio  
✅ **UI soignée**: shadcn/ui + Tailwind + Framer Motion  
✅ **Responsive**: Mobile-first avec BottomNav  
✅ **Cartographie**: Leaflet pour la géolocalisation  
✅ **Super Admin**: Interface bleue dédiée (11 pages)  

**Technologies principales**:
- React 18
- TypeScript 5
- Vite 5
- Tailwind CSS 3
- shadcn/ui (50+ composants)
- Express 4
- MySQL 8
- JWT
- Supabase (optionnel)
- React Hook Form + Zod
- React Query v5
- Framer Motion
- Leaflet
- Recharts

**Points forts**:
- Code typé (TypeScript)
- Architecture modulaire
- Composants réutilisables
- API RESTful
- Sécurité (bcrypt, JWT, RBAC)
- UX soignée (animations, notifications)
- Double auth système (Supabase + Backend MySQL)
- Rôles multiples (3 niveaux)
- Interface Super Admin complète

---

**FIN DU DOCUMENT** ✅
