# 📁 Structure Détaillée du Projet Urban Benin 229 (CityFix)

## 🎯 Vue d'ensemble du projet

**Urban Benin 229** (nom de code: **CityFix**) est une plateforme web citoyenne permettant aux habitants du Bénin de signaler des problèmes urbains (routes, éclairage, inondations, etc.) et de suivre leur résolution par les autorités municipales.

### 🏗️ Architecture technique

- **Frontend**: React 18 + TypeScript + Vite
- **Backend**: Node.js + Express + MySQL
- **Base de données**: MySQL (via backend) + Supabase (optionnel)
- **UI Framework**: shadcn/ui + Tailwind CSS
- **State Management**: React Query (TanStack Query)
- **Routing**: React Router v6
- **Animations**: Framer Motion

---

## 📂 Arborescence complète avec explications détaillées

### 1️⃣ **Fichiers de configuration racine**

#### `package.json`
**Rôle**: Configuration du projet et gestion des dépendances

```json
{
  "name": "vite_react_shadcn_ts",
  "scripts": {
    "dev": "vite",              // Lance le serveur de développement
    "build": "vite build",      // Compile pour la production
    "test": "vitest run"        // Exécute les tests
  },
  "dependencies": {
    "react": "^18.3.1",         // Bibliothèque UI principale
    "react-router-dom": "^6.30.1",  // Routing
    "@supabase/supabase-js": "^2.98.0",  // Client Supabase
    "@tanstack/react-query": "^5.83.0",  // Gestion état serveur
    "framer-motion": "^12.35.1"  // Animations
  }
}
```

**Explication**: 
- Contient TOUTES les dépendances du projet
- Définit les commandes npm disponibles
- Version du projet et métadonnées

---

#### `vite.config.ts`
**Rôle**: Configuration de l'outil de build Vite

```typescript
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",        // Écoute sur toutes les interfaces
    port: 8080,        // Port du serveur de dev
    strictPort: true,  // Force l'utilisation du port 8080
  },
  plugins: [react()],  // Plugin React officiel
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),  // Alias pour imports
    },
  },
}));
```

**Explication**:
- Configure le serveur de développement (port 8080)
- Active le plugin React SWC (plus rapide)
- Définit l'alias `@` pour pointer vers `/src` (ex: `@/components/...`)

---

#### `.env`
**Rôle**: Variables d'environnement (NON commitées dans Git)

```env
VITE_SUPABASE_URL="https://awuegghwatkqkeqmbhqt.supabase.co"
VITE_SUPABASE_PUBLISHABLE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
VITE_API_URL="http://localhost:3001"
```

**Explication**:
- `VITE_` = variables accessibles dans le code frontend
- URLs et clés d'API pour Supabase (auth/base de données)
- URL du backend API (serveur Express)

---

#### `tsconfig.json`
**Rôle**: Configuration TypeScript

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "jsx": "react-jsx",
    "strict": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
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
        primary: {...},    // Couleur principale
        secondary: {...},  // Couleur secondaire
        success: {...},    // Vert succès
        warning: {...},    // Orange attention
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

```typescript
const queryClient = new QueryClient();  // Cache pour React Query

const App = () => (
  <QueryClientProvider client={queryClient}>  #1: Provider React Query
    <AuthProvider>  #2: Provider d'authentification
      <TooltipProvider>  #3: Provider pour tooltips
        <Toaster />  #4: Notifications toast
        <Sonner />  #5: Autre système de notifications
        <BrowserRouter>  #6: Routing
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/signaler" element={<Signaler />} />
            <Route path="/dashboard" element={<Dashboard />} />
            {/* ... autres routes */}
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);
```

**Explication détaillée**:

**Providers (dans l'ordre)**:
1. **QueryClientProvider**: Rend accessible le client React Query partout (cache API)
2. **AuthProvider**: Gère l'état d'authentification (user connecté/non)
3. **TooltipProvider**: Active les tooltips shadcn/ui
4. **Toaster/Sonner**: Systèmes de notifications (succès, erreur, etc.)
5. **BrowserRouter**: Active le routing côté client

**Routes définies**:
- `/` → Page d'accueil ([Index](file://c:\Users\chery\Desktop\urban-benin229-main\src\pages\Index.tsx#L51-L303))
- `/signaler` → Formulaire de signalement
- `/carte` → Carte interactive
- `/signalements` → Liste des signalements
- `/dashboard` → Tableau de bord utilisateur
- `/connexion` → Page de login
- `/superadmin/*` → Routes admin (gestion plateforme)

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

### 3️⃣ **Dossier `/src/pages` - Pages principales**

#### `src/pages/Index.tsx` (Page d'accueil)
**Rôle**: Page d'accueil publique avec présentation de la plateforme

**Structure du code**:

```typescript
// Imports
import { Layout } from "@/components/layout/Layout";
import { StatsCards } from "@/components/reports/StatsCards";
import { ReportCard } from "@/components/reports/ReportCard";
import { useReportsBackend } from "@/hooks/useReportsBackend";

// Données statiques
const features = [
  { icon: MapPin, title: "Signalement facile", description: "..." },
  { icon: Zap, title: "Traitement rapide", description: "..." },
  // ...
];

const testimonials = [
  { name: "Marie K.", location: "Cotonou", rating: 5, comment: "..." },
  // ...
];

// Composant principal
export default function Index() {
  const { reports, loading } = useReportsBackend();  // Hook personnalisé
  
  // Trier les signalements (les 6 plus récents)
  const recentReports = [...reports]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 6);

  return (
    <Layout>
      {/* Section Hero */}
      <section className="py-20">
        <h1>Améliorons nos villes, {" "}
          <RotatingText words={["unis", "solidaires", ...]} />
        </h1>
        <p>Signalez les problèmes urbains dans votre ville</p>
        <Link to="/signaler"><Button>Signaler un problème</Button></Link>
      </section>

      {/* Stats */}
      <StatsCards />

      {/* Features */}
      <section>
        <h2>Comment ça marche ?</h2>
        {features.map(f => <FeatureCard {...f} />)}
      </section>

      {/* Signalements récents */}
      <section>
        <h2>Signalements récents</h2>
        {loading ? <Loader2 /> : recentReports.map(r => <ReportCard report={r} />)}
      </section>

      {/* CTA */}
      <section>
        <h2>Rejoignez le mouvement</h2>
        <Link to="/connexion"><Button>Créer un compte</Button></Link>
      </section>

      {/* Testimonials */}
      <section>
        {testimonials.map(t => <TestimonialCard {...t} />)}
      </section>

      {/* FAQ */}
      <section>
        <h2>Questions fréquentes</h2>
        {/* Questions/Réponses */}
      </section>
    </Layout>
  );
}
```

**Sections de la page**:
1. **Hero**: Titre accrocheur + boutons d'action
2. **Stats**: Compteurs (signalements, utilisateurs, villes)
3. **Features**: 4 fonctionnalités principales
4. **Recent Reports**: 6 derniers signalements (appel API)
5. **CTA**: Appel à l'action (créer un compte)
6. **Testimonials**: Avis utilisateurs
7. **FAQ**: Questions fréquentes

**Hooks utilisés**:
- `useReportsBackend()`: Récupère les signalements depuis le backend
- `useNavigate()`: Navigation programmatique
- `useState()`: États locaux

---

#### `src/pages/Signaler.tsx` (Page de signalement)
**Rôle**: Page contenant le formulaire de création de signalement

```typescript
import { Layout } from "@/components/layout/Layout";
import { ReportForm } from "@/components/reports/ReportForm";

export default function Signaler() {
  return (
    <Layout>
      <div className="container py-10">
        <ReportForm />
      </div>
    </Layout>
  );
}
```

**Explication**:
- Wrapper simple avec [Layout](file://c:\Users\chery\Desktop\urban-benin229-main\src\components\layout\Layout.tsx#L6-L15) (header + footer + nav)
- Délègue tout au composant [ReportForm](file://c:\Users\chery\Desktop\urban-benin229-main\src\components\reports\ReportForm.tsx#L19-L336)
- Padding vertical de 2.5rem (`py-10`)

**Formulaire ([ReportForm](file://c:\Users\chery\Desktop\urban-benin229-main\src\components\reports\ReportForm.tsx#L19-L336))**:
- Photo (optionnelle)
- Titre
- Description
- Catégorie (routes, éclairage, eau, etc.)
- Localisation (carte interactive)
- Enregistrement audio (optionnel)

---

#### `src/pages/Carte.tsx` (Page carte)
**Rôle**: Affiche la carte interactive avec tous les signalements

```typescript
import { MapView } from "@/components/map/MapView";
import { Layout } from "@/components/layout/Layout";

export default function Carte() {
  return (
    <Layout>
      <MapView />
    </Layout>
  );
}
```

**Fonctionnalités**:
- Carte Leaflet (OpenStreetMap)
- Marqueurs colorés par catégorie
- Popup au clic sur un marqueur
- Filtrage par ville/catégorie

---

#### `src/pages/Dashboard.tsx` (Tableau de bord)
**Rôle**: Redirige vers le bon dashboard selon le rôle

```typescript
// Vérifie le rôle de l'utilisateur
// - citizen → Dashboard citoyen
// - municipal_admin → Dashboard admin municipal
// - super_admin → Dashboard super admin
```

**Sous-pages du dashboard**:
- `dashboard/MesSignalements.tsx`: Mes signalements
- `dashboard/MonProfil.tsx`: Mon profil
- `dashboard/Parametres.tsx`: Paramètres
- `dashboard/AideSupport.tsx`: Aide

---

#### `src/pages/Connexion.tsx` (Page de connexion)
**Rôle**: Login + Inscription

**Deux onglets**:
1. **Se connecter**: Email + Mot de passe
2. **S'inscrire**: Email + Mot de passe + Nom complet + Ville

**Authentification**:
- Via le backend MySQL (JWT)
- Stockage du token dans localStorage/cookies
- Redirection après connexion

---

#### `src/pages/ReportDetail.tsx` (Détail signalement)
**Rôle**: Page de détail d'un signalement

**Contenu**:
- Photo en grand
- Titre + description
- Statut (Signalé, En cours, Résolu)
- Localisation
- Commentaires
- Bouton voter (👍)
- Bouton partager

---

### 4️⃣ **Dossier `/src/components` - Composants réutilisables**

#### `src/components/layout/Layout.tsx`
**Rôle**: Structure commune à toutes les pages

```typescript
export function Layout({ children }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />       # En-tête avec logo + navigation
      <main className="flex-1">{children}</main>  # Contenu de la page
      <Footer />       # Pied de page
      <BottomNav />    # Navigation mobile (en bas)
    </div>
  );
}
```

**Composants enfants**:
- **Header.tsx**: Logo, menu desktop, bouton connexion
- **Footer.tsx**: Liens légaux, réseaux sociaux
- **BottomNav.tsx**: Barre de nav mobile (icônes)

---

#### `src/components/reports/ReportCard.tsx`
**Rôle**: Carte de signalement (utilisée dans Index, Signalements, etc.)

**Structure**:
```typescript
<Card onClick={() => navigate(`/signalements/${report.id}`)}>
  {/* Image */}
  {report.imageUrl && (
    <img src={report.imageUrl} alt={report.title} />
  )}
  
  {/* Badge statut */}
  <StatusBadge status={report.status} />
  
  {/* Catégorie */}
  <span>{CATEGORY_ICONS[category]} {CATEGORY_LABELS[category]}</span>
  
  {/* Contenu */}
  <CardContent>
    <h3>{report.title}</h3>
    <p>{report.description}</p>
    
    {/* Audio */}
    {report.audioUrl && <audio controls src={report.audioUrl} />}
    
    {/* Localisation */}
    <span><MapPin /> {report.address}, {report.city}</span>
    
    {/* Actions */}
    <div>
      <button onClick={handleVote}>
        <ThumbsUp /> {report.votes}
      </button>
      <span><MessageCircle /> {report.commentsCount}</span>
      <span><Clock /> {timeAgo(report.createdAt)}</span>
    </div>
  </CardContent>
</Card>
```

**Fonctionnalités**:
- Cliqueable → redirige vers détail
- Affiche image, statut, catégorie
- Lecteur audio intégré
- Compteur de votes/commentaires
- Temps écoulé (ex: "il y a 2 heures")

---

#### `src/components/reports/ReportForm.tsx`
**Rôle**: Formulaire complet de création de signalement

**Champs**:
```typescript
<form onSubmit={handleSubmit}>
  {/* Photo */}
  <input type="file" accept="image/*" onChange={handleImageChange} />
  
  {/* Titre */}
  <Input value={title} onChange={e => setTitle(e.target.value)} />
  
  {/* Description */}
  <Textarea value={description} onChange={...} />
  
  {/* Catégorie */}
  <Select value={category} onValueChange={setCategory}>
    <SelectTrigger>
      <SelectValue placeholder="Choisir..." />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="road">Routes</SelectItem>
      <SelectItem value="lighting">Éclairage</SelectItem>
      {/* ... */}
    </SelectContent>
  </Select>
  
  {/* Localisation */}
  <LocationPickerMap 
    onLocationSelected={(lat, lng, address, city) => {
      setLatitude(lat);
      setLongitude(lng);
      setAddress(address);
      setCity(city);
    }} 
  />
  
  {/* Audio */}
  <AudioRecorder onRecordingComplete={setAudioBlob} />
  
  {/* Submit */}
  <Button type="submit" disabled={isLoading}>
    {isLoading ? <Loader2 /> : "Envoyer le signalement"}
  </Button>
</form>
```

**Gestion de la soumission**:
1. Validation des champs obligatoires
2. Création FormData
3. Ajout image/audio en Base64
4. Appel API POST `/reports`
5. Redirection vers détail si succès
6. Notification toast

---

#### `src/components/map/MapView.tsx`
**Rôle**: Carte interactive Leaflet

```typescript
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';

export function MapView() {
  return (
    <MapContainer center={[6.4969, 2.6289]} zoom={13} scrollWheelZoom={false}>
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='© OpenStreetMap contributors'
      />
      
      {reports.map(report => (
        <Marker 
          key={report.id} 
          position={[report.latitude, report.longitude]}
        >
          <Popup>
            <strong>{report.title}</strong><br/>
            {report.category}<br/>
            <Link to={`/signalements/${report.id}`}>Voir détails</Link>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
```

**Fonctionnalités**:
- Centre sur le Bénin (Coordonnées: 6.4969, 2.6289)
- Tuiles OpenStreetMap
- Marqueurs pour chaque signalement
- Popup au clic avec infos rapides

---

#### `src/components/ui/*` (Composants shadcn/ui)
**Rôle**: Bibliothèque de composants UI préfabriqués

**Liste des composants**:
- `accordion.tsx`: Accordéon
- `alert-dialog.tsx`: Dialogues d'alerte
- `avatar.tsx`: Avatars
- `badge.tsx`: Badges (statuts, étiquettes)
- `button.tsx`: Boutons (variants: primary, outline, ghost)
- `card.tsx`: Cartes
- `dialog.tsx`: Modales
- `dropdown-menu.tsx`: Menus déroulants
- `input.tsx`: Champs texte
- `label.tsx`: Labels de formulaire
- `select.tsx`: Selects
- `table.tsx`: Tableaux
- `tabs.tsx`: Onglets
- `textarea.tsx`: Zones de texte
- `toast.tsx`: Notifications
- `tooltip.tsx`: Infobulles
- ... (+30 composants)

**Utilisation**:
```typescript
import { Button } from "@/components/ui/button";

<Button variant="primary">Cliquez-moi</Button>
```

---

### 5️⃣ **Dossier `/src/hooks` - Hooks personnalisés**

#### `src/hooks/useAuth.tsx`
**Rôle**: Gestion de l'authentification

```typescript
interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  profile: { full_name: string; avatar_url: string; city: string } | null;
  signUp: (email, password, fullName) => Promise<{ error }>;
  signIn: (email, password) => Promise<{ error }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>(undefined);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);

  // Écouter les changements d'auth
  useEffect(() => {
    supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) fetchProfile(session.user.id);
    });
    
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });
  }, []);

  // Récupérer le profil
  const fetchProfile = async (userId) => {
    const { data } = await supabase
      .from("profiles")
      .select("full_name, avatar_url, city")
      .eq("user_id", userId)
      .single();
    setProfile(data);
  };

  // Inscription
  const signUp = async (email, password, fullName) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } }
    });
    return { error };
  };

  // Connexion
  const signIn = async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    return { error };
  };

  // Déconnexion
  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ 
      user, session, loading, profile, 
      signUp, signIn, signOut 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

// Hook personnalisé
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
```

**Utilisation dans un composant**:
```typescript
function MyComponent() {
  const { user, signIn, signOut } = useAuth();
  
  return (
    <div>
      {user ? (
        <span>Bonjour {user.email}</span>
      ) : (
        <button onClick={() => signIn("test@test.com", "pwd")}>
          Se connecter
        </button>
      )}
    </div>
  );
}
```

---

#### `src/hooks/useReportsBackend.ts`
**Rôle**: Récupération des signalements depuis le backend

```typescript
export function useReportsBackend() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const data = await api.getReports();  // Appel API
      setReports(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const createReport = async (formData) => {
    const reportData = await api.createReport(token, formData);
    return reportData.report;
  };

  useEffect(() => {
    fetchReports();  // Charge au montage
  }, []);

  return { reports, loading, error, refetch: fetchReports, createReport };
}
```

**Utilisation**:
```typescript
function Index() {
  const { reports, loading, error } = useReportsBackend();
  
  if (loading) return <Spinner />;
  if (error) return <Error message={error} />;
  
  return (
    <div>
      {reports.map(r => <ReportCard report={r} />)}
    </div>
  );
}
```

---

#### `src/hooks/useVote.ts`
**Rôle**: Gestion des votes sur les signalements

```typescript
export function useVote(reportId) {
  const [hasVoted, setHasVoted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const toggleVote = async () => {
    setIsLoading(true);
    try {
      if (hasVoted) {
        await api.removeVote(reportId);  // Retirer vote
        setHasVoted(false);
      } else {
        await api.addVote(reportId);  // Ajouter vote
        setHasVoted(true);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return { hasVoted, toggleVote, isLoading };
}
```

**Utilisation**:
```typescript
function ReportCard({ report }) {
  const { hasVoted, toggleVote, isLoading } = useVote(report.id);
  
  return (
    <button 
      onClick={toggleVote} 
      disabled={isLoading}
      className={hasVoted ? "text-primary" : ""}
    >
      <ThumbsUp className={hasVoted ? "fill-primary" : ""} />
      {report.votes}
    </button>
  );
}
```

---

### 6️⃣ **Dossier `/src/types` - Types TypeScript**

#### `src/types/report.ts`
**Rôle**: Définition des types pour les signalements

```typescript
// Catégories possibles
export type ReportCategory =
  | "road"        // Routes dégradées
  | "lighting"    // Lampadaires cassés
  | "flood"       // Inondations
  | "waste"       // Déchets
  | "traffic"     // Feux de signalisation
  | "water"       // Problèmes d'eau
  | "electricity" // Électricité
  | "infrastructure";

// Statuts possibles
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
  imageUrl?: string;
  audioUrl?: string;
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

**Utilisation**:
```typescript
function ReportCard({ report }: { report: Report }) {
  // TypeScript vérifie que report correspond à l'interface
  return (
    <div>
      <span>{CATEGORY_LABELS[report.category]}</span>
      <StatusBadge status={report.status} />
    </div>
  );
}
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

### 8️⃣ **Dossier `/server` - Backend Node.js**

#### `server/server.js`
**Rôle**: Serveur API Express + MySQL

**Structure**:

```javascript
import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';

const app = express();

// Middleware
app.use(cors());  // Autoriser requêtes frontend
app.use(express.json());  // Parser JSON
app.use(multer({ storage: multer.memoryStorage() }).array('files'));  // Upload fichiers

// Configuration MySQL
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
    req.user = user;  // Ajoute user à la requête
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
// VOTES - Ajouter
// ============================================================
app.post('/reports/:report_id/vote', authenticateToken, async (req, res) => {
  try {
    const connection = await pool.getConnection();
    
    // Vérifier vote existant
    const [votes] = await connection.query(
      'SELECT id FROM votes WHERE report_id = ? AND user_id = ?',
      [req.params.report_id, req.user.id]
    );
    
    if (votes.length > 0) {
      return res.status(400).json({ error: 'Déjà voté' });
    }
    
    // Créer vote
    await connection.query(
      'INSERT INTO votes (id, report_id, user_id) VALUES (?, ?, ?)',
      [uuidv4(), req.params.report_id, req.user.id]
    );
    
    // Incrémenter compteur
    await connection.query(
      'UPDATE reports SET votes_count = votes_count + 1 WHERE id = ?',
      [req.params.report_id]
    );
    
    await connection.release();
    
    res.json({ success: true, message: 'Vote ajouté' });
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// Démarrer le serveur
// ============================================================
const PORT = process.env.PORT || 3001;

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
| POST | `/reports` | Créer signalement | Oui |
| GET | `/reports/:id` | Détail signalement | Non |
| POST | `/reports/:id/vote` | Voter | Oui |
| DELETE | `/reports/:id/vote` | Retirer vote | Oui |
| GET | `/users/profile` | Profil utilisateur | Oui |
| PUT | `/users/profile` | Modifier profil | Oui |

---

### 9️⃣ **Dossier `/src/integrations` - Clients API**

#### `src/integrations/supabase/client.ts`
**Rôle**: Configuration client Supabase

```typescript
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    storage: localStorage,  // Persist session
    persistSession: true,
    autoRefreshToken: true,
  }
});
```

**Utilisation**:
```typescript
import { supabase } from "@/integrations/supabase/client";

// Requête SQL
const { data } = await supabase
  .from('reports')
  .select('*')
  .eq('city', 'Cotonou');

// Auth
await supabase.auth.signUp({ email, password });
```

---

#### `src/integrations/api/client.ts`
**Rôle**: Fonctions utilitaires pour appels API backend

```typescript
const API_URL = import.meta.env.VITE_API_URL;

export const api = {
  // Récupérer signalements
  getReports: async () => {
    const res = await fetch(`${API_URL}/reports`);
    return res.json();
  },
  
  // Créer signalement
  createReport: async (token, formData) => {
    const res = await fetch(`${API_URL}/reports`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: formData,
    });
    return res.json();
  },
  
  // Voter
  addVote: async (reportId) => {
    const token = localStorage.getItem('token');
    const res = await fetch(`${API_URL}/reports/${reportId}/vote`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
    });
    return res.json();
  },
};
```

---

### 🔟 **Fichiers SQL - Base de données**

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

-- Insérer super admin
INSERT INTO users (id, email, password_hash, email_verified, is_active)
VALUES ('super-admin-id', 'admin@cityfix.bj', '$2a$10$hashed_password', TRUE, TRUE);

INSERT INTO user_roles (id, user_id, role)
VALUES ('role-id', 'super-admin-id', 'super_admin');
```

---

## 🔄 Flux de données complet

### Exemple: Création d'un signalement

```
1. Utilisateur remplit formulaire (/signaler)
   ↓
2. ReportForm.tsx collecte données + image + audio
   ↓
3. useReportsBackend.createReport() appelé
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
        DEFAULT: 'hsl(221, 83%, 53%)',  // Bleu
        foreground: 'hsl(210, 40%, 98%)'
      },
      secondary: {
        DEFAULT: 'hsl(215, 27%, 47%)',  // Bleu foncé
        foreground: 'hsl(210, 40%, 98%)'
      },
      success: {
        DEFAULT: 'hsl(142, 76%, 36%)',  // Vert
        foreground: 'hsl(355.7, 100%, 97%)'
      },
      warning: {
        DEFAULT: 'hsl(38, 92%, 50%)',   // Orange
        foreground: 'hsl(48, 96%, 89%)'
      },
      destructive: {
        DEFAULT: 'hsl(0, 84%, 60%)',    // Rouge
        foreground: 'hsl(210, 40%, 98%)'
      }
    }
  }
}
```

### Composants UI

Tous les composants viennent de **shadcn/ui**, une bibliothèque de composants copiables-collables.

**Exemple avec Button**:
```typescript
import { Button } from "@/components/ui/button";

// Variantes disponibles
<Button variant="default">Primary</Button>      // Bleu
<Button variant="outline">Outline</Button>      // Bordure
<Button variant="ghost">Ghost</Button>          // Transparent
<Button variant="destructive">Danger</Button>   // Rouge
<Button variant="secondary">Secondary</Button>  // Gris

// Tailles
<Button size="sm">Small</Button>
<Button size="default">Default</Button>
<Button size="lg">Large</Button>
<Button size="icon">🔍</Button>  // Carré (icône seulement)
```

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

---

## 📊 Diagramme d'architecture

```
┌─────────────────────────────────────────┐
│           NAVIGATEUR                    │
│                                         │
│  ┌───────────────────────────────────┐ │
│  │  React App (Vite)                 │ │
│  │                                   │ │
│  │  ┌─────────────┐  ┌────────────┐ │ │
│  │  │  Pages      │  │ Components │ │ │
│  │  │  - Index    │  │ - Layout   │ │ │
│  │  │  - Signaler │  │ - Cards    │ │ │
│  │  │  - Dashboard│  │ - Forms    │ │ │
│  │  └─────────────┘  └────────────┘ │ │
│  │                                   │ │
│  │  ┌─────────────┐  ┌────────────┐ │ │
│  │  │  Hooks      │  │  Types     │ │ │
│  │  │  - useAuth  │  │ - Report   │ │ │
│  │  │  - useReps  │  │ - User     │ │ │
│  │  └─────────────┘  └────────────┘ │ │
│  └───────────────────────────────────┘ │
└─────────────────────────────────────────┘
              ↕ HTTP/Fetch
┌─────────────────────────────────────────┐
│         SERVEUR EXPRESS (Node.js)       │
│                                         │
│  ┌───────────────────────────────────┐ │
│  │  Routes                           │ │
│  │  - /auth/* (login, signup)        │ │
│  │  - /reports/* (CRUD)              │ │
│  │  - /users/* (profile)             │ │
│  │  - /votes/*                       │ │
│  └───────────────────────────────────┘ │
│              ↕ MySQL Pool               │
│  ┌───────────────────────────────────┐ │
│  │  Middleware                       │ │
│  │  - authenticateToken (JWT)        │ │
│  │  - multer (uploads)               │ │
│  │  - cors                           │ │
│  └───────────────────────────────────┘ │
└─────────────────────────────────────────┘
              ↕ SQL Queries
┌─────────────────────────────────────────┐
│           MYSQL DATABASE                │
│                                         │
│  ┌──────────┐  ┌──────────┐            │
│  │  users   │  │ profiles │            │
│  ├──────────┤  ├──────────┤            │
│  │ id       │  │ id       │            │
│  │ email    │  │ user_id  │ (FK)       │
│  │ pwd_hash │  │ full_name│            │
│  └──────────┘  └──────────┘            │
│                                         │
│  ┌──────────┐  ┌──────────┐            │
│  │ reports  │  │ votes    │            │
│  ├──────────┤  ├──────────┤            │
│  │ id       │  │ id       │            │
│  │ user_id  │  │ user_id  │ (FK)       │
│  │ title    │  │ report_id│ (FK)       │
│  │ status   │  └──────────┘            │
│  └──────────┘                          │
│                                         │
│  ┌──────────┐  ┌──────────┐            │
│  │ comments │  │user_roles│            │
│  ├──────────┤  ├──────────┤            │
│  │ id       │  │ user_id  │ (FK)       │
│  │ report_id│  │ role     │            │
│  │ user_id  │  └──────────┘            │
│  └──────────┘                          │
└─────────────────────────────────────────┘
```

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

✅ **Frontend moderne**: React + TypeScript + Vite  
✅ **Backend robuste**: Node.js + Express + MySQL  
✅ **Authentification**: JWT avec rôles (citoyen, admin, super admin)  
✅ **Fonctionnalités riches**: Signalements, votes, commentaires, audio  
✅ **UI soignée**: shadcn/ui + Tailwind + Framer Motion  
✅ **Responsive**: Mobile-first avec BottomNav  
✅ **Cartographie**: Leaflet pour la géolocalisation  

**Technologies principales**:
- React 18
- TypeScript 5
- Vite 5
- Tailwind CSS 3
- shadcn/ui
- Express 4
- MySQL 8
- JWT
- Supabase (optionnel)

**Points forts**:
- Code typé (TypeScript)
- Architecture modulaire
- Composants réutilisables
- API RESTful
- Sécurité (bcrypt, JWT)
- UX soignée (animations, notifications)
