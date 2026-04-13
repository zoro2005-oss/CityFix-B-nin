# 📁 STRUCTURE DÉTAILLÉE — SUPER ADMIN MODULE

**Date :** 24 Mars 2026  
**Version :** 1.0  
**Statut :** ✅ **DOCUMENTATION COMPLÈTE**

---

## 🎯 **VUE D'ENSEMBLE**

Le module Super Admin est une interface complètement séparée du site citoyen, permettant d'administrer l'ensemble de l'application CityFix Bénin.

**Caractéristiques :**
- 🔐 Authentification indépendante
- 🎨 Design system propre (bleu)
- 📊 11 pages fonctionnelles
- 🔒 Protection par rôle `super_admin`
- 📱 Responsive (sidebar + mobile)

---

## 📂 **STRUCTURE DES DOSSIERS**

```
urban-benin229-main/
│
├── src/
│   │
│   ├── hooks/
│   │   └── useSuperAdminAuth.tsx          ← Hook d'authentification
│   │
│   ├── components/
│   │   ├── superadmin/
│   │   │   ├── SuperAdminHeader.tsx       ← Header dashboard
│   │   │   └── StatCard.tsx               ← Carte stats
│   │   │
│   │   ├── layout/
│   │   │   └── SuperAdminSidebar.tsx      ← Sidebar navigation
│   │   │
│   │   └── guards/
│   │       └── SuperAdminProtectedRoute.tsx  ← Protection routes
│   │
│   └── pages/
│       └── superadmin/
│           ├── Login.tsx                  ← Connexion
│           ├── Dashboard.tsx              ← Tableau de bord
│           ├── Signalements.tsx           ← Liste signalements
│           ├── SignalementDetail.tsx      ← Détail signalement
│           ├── Directeurs.tsx             ← Directeurs départementaux
│           ├── DirecteurDetail.tsx        ← Détail directeur
│           ├── Utilisateurs.tsx           ← Gestion utilisateurs
│           ├── Citoyens.tsx               ← Liste citoyens
│           ├── MunicipalAdmins.tsx        ← Liste municipal admins
│           ├── Statistiques.tsx           ← Stats avancées
│           └── Parametres.tsx             ← Paramètres
│
└── server/
    └── server.js                          ← Backend (role dans /auth/signin)
```

---

## 🔐 **1. HOOKS — `src/hooks/`**

### **useSuperAdminAuth.tsx** (110 lignes)

**Rôle :** Hook d'authentification pour les super admins

**Fonctionnalités :**
- ✅ Connexion avec vérification du rôle `super_admin`
- ✅ Stockage sécurisé dans `localStorage` (clés `admin_*`)
- ✅ Navigation automatique vers `/superadmin/dashboard`
- ✅ Déconnexion avec nettoyage complet

**Code principal :**

```typescript
import { createContext, useContext, useState } from "react";
import { useNavigate } from "react-router-dom";

export interface AdminUser {
  id: string;
  email: string;
  full_name?: string;
}

interface SuperAdminAuthContextType {
  admin: AdminUser | null;
  token: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => void;
}

const SuperAdminAuthContext = createContext<SuperAdminAuthContextType | undefined>(undefined);
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

// Clés localStorage EXCLUSIVES à l'admin
const KEYS = {
  TOKEN: "admin_token",
  USER:  "admin_user",
  ROLE:  "admin_role",
};

export function SuperAdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [admin, setAdmin] = useState<AdminUser | null>(() => {
    try {
      const stored = localStorage.getItem(KEYS.USER);
      return stored ? JSON.parse(stored) : null;
    } catch { return null; }
  });
  
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem(KEYS.TOKEN)
  );
  
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const signIn = async (email: string, password: string) => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/auth/signin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      // Log temporaire pour déboguer
      console.log("Réponse backend:", data);

      if (!res.ok) {
        setLoading(false);
        return { error: data.error || "Email ou mot de passe incorrect" };
      }

      // Lire le rôle depuis la réponse
      const userRole = data.role || data.user?.role;

      // Autoriser UNIQUEMENT les super_admin
      if (userRole !== "super_admin") {
        setLoading(false);
        return { error: "Accès refusé. Ce compte n'est pas un super administrateur." };
      }

      // Sauvegarder dans les clés admin
      localStorage.setItem(KEYS.TOKEN, data.token);
      localStorage.setItem(KEYS.USER, JSON.stringify(data.user));
      localStorage.setItem(KEYS.ROLE, "super_admin");
      setToken(data.token);
      setAdmin(data.user);

      setLoading(false);
      navigate("/superadmin/dashboard");
      return { error: null };
    } catch {
      setLoading(false);
      return { error: "Erreur réseau." };
    }
  };

  const signOut = () => {
    localStorage.removeItem(KEYS.TOKEN);
    localStorage.removeItem(KEYS.USER);
    localStorage.removeItem(KEYS.ROLE);
    setAdmin(null);
    setToken(null);
    navigate("/superadmin");
  };

  return (
    <SuperAdminAuthContext.Provider value={{ 
      admin, 
      token, 
      loading, 
      isAuthenticated: !!admin,
      signIn, 
      signOut 
    }}>
      {children}
    </SuperAdminAuthContext.Provider>
  );
}

export function useSuperAdminAuth() {
  const context = useContext(SuperAdminAuthContext);
  if (context === undefined) {
    throw new Error(
      "useSuperAdminAuth must be used within a SuperAdminAuthProvider"
    );
  }
  return context;
}
```

**Points clés :**
- Ligne 52-57 : Vérification stricte du rôle `super_admin`
- Ligne 60-64 : Stockage dans `admin_token`, `admin_user`, `admin_role`
- Ligne 78 : Navigation vers `/superadmin/dashboard` après connexion
- Ligne 83-88 : Déconnexion complète avec nettoyage

---

## 🎨 **2. COMPONENTS — `src/components/`**

### **2.1 Super Admin Components (`superadmin/`)**

#### **SuperAdminHeader.tsx** (92 lignes)

**Rôle :** Header de toutes les pages admin

**Design :**
- Fond bleu dégradé (`from-primary via-primary/90 to-accent`)
- Titre dynamique + icône
- Bouton rouge "Déconnexion" bien visible

**Code :**

```tsx
import { Button } from "@/components/ui/button";
import { Shield, LogOut, Menu, ArrowLeft } from "lucide-react";
import { useSuperAdminAuth } from "@/hooks/useSuperAdminAuth";

interface SuperAdminHeaderProps {
  title?: string;
  icon?: React.ReactNode;
  showBackButton?: boolean;
  onBack?: () => void;
  onMenuClick?: () => void;
  onLogout?: () => void;
}

export function SuperAdminHeader({
  title = "Super Admin",
  icon = <Shield className="h-6 w-6 text-white" />,
  showBackButton = false,
  onBack,
  onMenuClick,
  onLogout,
}: SuperAdminHeaderProps) {
  const { signOut } = useSuperAdminAuth();

  return (
    <header className="bg-gradient-to-r from-primary via-primary/90 to-accent shadow-xl border-b border-primary/20 sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Section gauche - Menu + Titre */}
          <div className="flex items-center gap-3">
            {onMenuClick && (
              <Button
                onClick={onMenuClick}
                variant="ghost"
                size="sm"
                className="lg:hidden text-white hover:bg-primary/80"
              >
                <Menu className="h-5 w-5" />
              </Button>
            )}
            
            <div className="flex items-center gap-3">
              {showBackButton && onBack && (
                <Button
                  onClick={onBack}
                  variant="outline"
                  size="sm"
                  className="gap-2 border-primary/30 text-white hover:bg-primary/80 hidden sm:flex"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Retour
                </Button>
              )}
              
              <div className="flex items-center gap-2">
                <div className="p-2 bg-primary/30 rounded-lg shadow-inner">
                  {icon}
                </div>
                <h1 className="text-xl sm:text-2xl font-bold text-white tracking-wide">
                  {title}
                </h1>
              </div>
            </div>
          </div>

          {/* Section droite - Bouton Déconnexion */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                signOut();
                if (onLogout) onLogout();
              }}
              className="flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-medium rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Déconnexion
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
```

**Éléments importants :**
- Ligne 30 : Hook `useSuperAdminAuth` pour la déconnexion
- Ligne 70-78 : Bouton rouge "Déconnexion" avec icône LogOut
- Ligne 72 : Appel combiné `signOut()` + callback `onLogout`

---

#### **StatCard.tsx** (40 lignes)

**Rôle :** Afficher une statistique sous forme de carte

**Code :**

```tsx
import { Card, CardContent } from "@/components/ui/card";

interface StatCardProps {
  title: string;
  value: number | string;
  icon?: React.ReactNode;
  color?: string;
}

export function StatCard({ title, value, icon, color = "blue" }: StatCardProps) {
  return (
    <Card className="border-l-4" style={{ borderLeftColor: color }}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold mt-1">{value}</p>
          </div>
          {icon && (
            <div className={`p-3 rounded-full bg-${color}-100 text-${color}-600`}>
              {icon}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
```

**Utilisation :**
```tsx
<StatCard 
  title="Total Signalements" 
  value={stats.totalReports} 
  icon={<FileText />} 
  color="blue" 
/>
```

---

### **2.2 Layout Components (`layout/`)**

#### **SuperAdminSidebar.tsx** (165 lignes)

**Rôle :** Sidebar de navigation gauche

**Design :**
- Logo CityFix Bénin (identique site citizen)
- Texte "Super Admin" en dessous
- 6 items de navigation
- Bouton déconnexion en bas

**Code :**

```tsx
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { 
  LayoutDashboard, 
  ClipboardList, 
  UserCheck, 
  BarChart3,
  Users,
  Settings,
  LogOut,
  X,
  MapPin
} from "lucide-react";
import { toast } from "sonner";

interface Stats {
  directorRequests?: number;
}

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  stats?: Stats | null;
}

export function Sidebar({ isOpen, onClose, stats }: SidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("userRole");
    localStorage.removeItem("userId");
    toast.success("Déconnexion réussie");
    navigate("/superadmin");
    onClose();
  };

  const navItems = [
    {
      icon: LayoutDashboard,
      label: "Tableau de bord",
      path: "/superadmin/dashboard",
      active: location.pathname === "/superadmin/dashboard",
    },
    {
      icon: ClipboardList,
      label: "Signalements",
      path: "/superadmin/signalements",
      active: location.pathname === "/superadmin/signalements",
    },
    {
      icon: UserCheck,
      label: "Directeurs",
      path: "/superadmin/directeurs",
      active: location.pathname === "/superadmin/directeurs",
      badge: stats?.directorRequests ?? 0,
    },
    {
      icon: Users,
      label: "Utilisateurs",
      path: "/superadmin/utilisateurs",
      active: location.pathname === "/superadmin/utilisateurs",
    },
    {
      icon: BarChart3,
      label: "Statistiques",
      path: "/superadmin/statistiques",
      active: location.pathname === "/superadmin/statistiques",
    },
    {
      icon: Settings,
      label: "Paramètres",
      path: "/superadmin/parametres",
      active: location.pathname === "/superadmin/parametres",
    },
  ];

  return (
    <>
      {/* Overlay pour mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed left-0 top-0 h-full w-64 bg-card shadow-xl border-r border-primary/20 transform transition-transform duration-300 z-50 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      } lg:translate-x-0`}>
        
        {/* Header avec Logo CityFix Bénin */}
        <div className="p-6 border-b border-primary/20">
          <div className="flex items-center justify-between">
            {/* Logo CityFix Benin - IDENTIQUE au site principal */}
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary flex-shrink-0 shadow-lg">
                <MapPin className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <span className="font-display text-xl font-bold tracking-tight text-foreground block">
                  CityFix <span className="text-primary">Bénin</span>
                </span>
                <span className="text-xs text-muted-foreground font-medium block mt-0.5">
                  Super Admin
                </span>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="lg:hidden"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.path}
              onClick={() => {
                navigate(item.path);
                onClose();
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-colors ${
                item.active 
                  ? 'bg-gradient-to-r from-primary to-secondary text-white shadow-md' 
                  : 'text-foreground hover:bg-primary/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <item.icon className={`h-5 w-5 ${item.active ? 'text-white' : 'text-muted-foreground'}`} />
                <span className="font-medium">{item.label}</span>
              </div>
              {item.badge !== undefined && item.badge > 0 && (
                <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                  item.active ? 'bg-white text-primary' : 'bg-primary text-white'
                }`}>
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* Logout */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-primary/20">
          <Button
            onClick={handleLogout}
            variant="outline"
            className="w-full gap-2 border-destructive/30 text-destructive hover:bg-destructive/10"
          >
            <LogOut className="h-4 w-4" />
            Déconnexion
          </Button>
        </div>
      </aside>
    </>
  );
}
```

**Points importants :**
- Lignes 95-107 : Logo CityFix Bénin + "Super Admin"
- Lignes 39-77 : Configuration des 6 items de navigation
- Ligne 56 : Badge pour les demandes directeurs en attente
- Lignes 148-156 : Bouton déconnexion en bas

---

### **2.3 Guards Components (`guards/`)**

#### **SuperAdminProtectedRoute.tsx** (50 lignes)

**Rôle :** Protéger les routes admin (optionnel, maintenant géré par `SuperAdminRoute`)

**Code :**

```tsx
import { Navigate, Outlet } from "react-router-dom";
import { useSuperAdminAuth } from "@/hooks/useSuperAdminAuth";

export default function SuperAdminProtectedRoute() {
  const { admin, loading } = useSuperAdminAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!admin) {
    return <Navigate to="/superadmin" replace />;
  }

  return <Outlet />;
}
```

---

## 📄 **3. PAGES — `src/pages/superadmin/`**

### **3.1 Authentication**

#### **Login.tsx** (~200 lignes)

**Rôle :** Formulaire de connexion super admin

**Structure :**
```tsx
- Formulaire centré verticalement
- Champ email + password
- Validation stricte rôle super_admin
- Redirection vers /superadmin/dashboard
```

**Extrait code :**

```tsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSuperAdminAuth } from "@/hooks/useSuperAdminAuth";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Lock, Mail } from "lucide-react";

export default function SuperAdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { signIn, loading } = useSuperAdminAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const result = await signIn(email, password);
    
    if (result.error) {
      // Erreur affichée
      toast.error(result.error);
    } else {
      // Navigation automatique vers /superadmin/dashboard
      navigate("/superadmin/dashboard");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-blue-50">
      <Card className="w-full max-w-md shadow-2xl border-blue-200">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center">
            <Shield className="h-8 w-8 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold text-blue-900">
            Super Admin
          </CardTitle>
          <p className="text-muted-foreground">
            Espace réservé aux administrateurs
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  type="email"
                  placeholder="admin@cityfix.bj"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Mot de passe</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>
            
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Connexion..." : "Se connecter"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
```

**Credentials test :**
- Email : `admin@cityfix.bj`
- Password : `admin123`

---

### **3.2 Dashboard & Stats**

#### **Dashboard.tsx** (~200 lignes)

**Rôle :** Vue d'ensemble avec statistiques globales

**Structure :**
```tsx
- SuperAdminSidebar (navigation)
- SuperAdminHeader (header)
- Cartes statistiques (total, pending, resolved, etc.)
- Graphiques simples
- Derniers signalements
```

**Extrait :**

```tsx
import { SuperAdminSidebar } from "@/components/layout/SuperAdminSidebar";
import { SuperAdminHeader } from "@/components/superadmin/SuperAdminHeader";
import { StatCard } from "@/components/superadmin/StatCard";
import { FileText, CheckCircle, Clock, Users } from "lucide-react";

export default function SuperAdminDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [stats, setStats] = useState({
    totalReports: 0,
    pendingReports: 0,
    resolvedReports: 0,
    totalUsers: 0,
  });

  useEffect(() => {
    // Charger les stats depuis le backend
    loadStats();
  }, []);

  const loadStats = async () => {
    const response = await fetch('http://localhost:3001/admin/stats', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await response.json();
    setStats(data);
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <SuperAdminSidebar 
        isOpen={sidebarOpen} 
        onClose={() => setSidebarOpen(false)} 
      />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <SuperAdminHeader 
          title="Tableau de Bord" 
          icon={<BarChart3 />}
        />
        
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
              <StatCard 
                title="Total Signalements" 
                value={stats.totalReports} 
                icon={<FileText />} 
                color="blue" 
              />
              <StatCard 
                title="En Attente" 
                value={stats.pendingReports} 
                icon={<Clock />} 
                color="yellow" 
              />
              <StatCard 
                title="Résolus" 
                value={stats.resolvedReports} 
                icon={<CheckCircle />} 
                color="green" 
              />
              <StatCard 
                title="Utilisateurs" 
                value={stats.totalUsers} 
                icon={<Users />} 
                color="purple" 
              />
            </div>
            
            {/* Reste du contenu */}
          </div>
        </main>
      </div>
    </div>
  );
}
```

---

#### **Statistiques.tsx** (~300 lignes)

**Rôle :** Statistiques avancées avec filtres

**Fonctionnalités :**
- Filtres par période (jour, semaine, mois, année)
- Filtres par ville/catégorie
- Graphiques Recharts
- Export CSV

---

### **3.3 Signalements**

#### **Signalements.tsx** (~350 lignes)

**Rôle :** Liste complète des signalements

**Fonctionnalités :**
- Tableau avec tous les signalements
- Filtres (statut, ville, catégorie, date)
- Actions (valider, rejeter, modifier statut)
- Pagination

**Extrait :**

```tsx
const [reports, setReports] = useState([]);
const [filters, setFilters] = useState({
  status: "",
  city: "",
  category: "",
});

// Charger les signalements
useEffect(() => {
  fetchReports();
}, [filters]);

const fetchReports = async () => {
  const params = new URLSearchParams(filters).toString();
  const response = await fetch(`http://localhost:3001/reports?${params}`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const data = await response.json();
  setReports(data);
};

// Dans le render
<table>
  <thead>
    <tr>
      <th>Titre</th>
      <th>Ville</th>
      <th>Statut</th>
      <th>Actions</th>
    </tr>
  </thead>
  <tbody>
    {reports.map(report => (
      <tr key={report.id}>
        <td>{report.title}</td>
        <td>{report.city}</td>
        <td><StatusBadge status={report.status} /></td>
        <td>
          <Button onClick={() => updateStatus(report.id, 'validated')}>
            Valider
          </Button>
        </td>
      </tr>
    ))}
  </tbody>
</table>
```

---

#### **SignalementDetail.tsx** (~400 lignes)

**Rôle :** Détail complet d'un signalement

**Sections :**
1. Informations générales (titre, description, photo)
2. Localisation (carte)
3. Historique des statuts
4. Commentaires admin
5. Actions (changer statut, assigner)

---

### **3.4 Directeurs**

#### **Directeurs.tsx** (~320 lignes)

**Rôle :** Gestion des directeurs départementaux

**Fonctionnalités :**
- Liste des directeurs par département
- Demandes en attente (badge dans sidebar)
- Actions (approuver/rejeter demande)
- Stats par département

**Extrait :**

```tsx
const [directors, setDirectors] = useState([]);
const [pendingRequests, setPendingRequests] = useState([]);

// Approuver un directeur
const handleApprove = async (directorId) => {
  await fetch(`http://localhost:3001/directors/${directorId}/approve`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` }
  });
  toast.success("Directeur approuvé");
  loadDirectors();
};

// Rejeter un directeur
const handleReject = async (directorId) => {
  await fetch(`http://localhost:3001/directors/${directorId}/reject`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` }
  });
  toast.error("Directeur rejeté");
  loadDirectors();
};
```

---

#### **DirecteurDetail.tsx** (~380 lignes)

**Rôle :** Profil détaillé d'un directeur

**Sections :**
- Informations personnelles
- Département
- Statistiques (signalements traités)
- Historique

---

### **3.5 Utilisateurs**

#### **Utilisateurs.tsx** (~650 lignes)

**Rôle :** Management global des utilisateurs

**Onglets :**
1. **Tous** → Vue globale
2. **Citoyens** → Sous-page `/citoyens`
3. **Municipal Admins** → Sous-page `/municipal-admins`

**Fonctionnalités :**
- CRUD complet (Create, Read, Update, Delete)
- Filtres avancés
- Export CSV
- Rôles et permissions

**Structure :**

```tsx
<Tabs defaultValue="all">
  <TabsList>
    <TabsTrigger value="all">Tous</TabsTrigger>
    <TabsTrigger value="citizens">Citoyens</TabsTrigger>
    <TabsTrigger value="municipal">Municipal Admins</TabsTrigger>
  </TabsList>
  
  <TabsContent value="all">
    {/* Liste complète */}
  </TabsContent>
  
  <TabsContent value="citizens">
    <Citoyens />
  </TabsContent>
  
  <TabsContent value="municipal">
    <MunicipalAdmins />
  </TabsContent>
</Tabs>
```

---

#### **Citoyens.tsx** (~200 lignes)

**Rôle :** Liste des citoyens

**Fonctionnalités :**
- Tableau des citoyens
- Stats par ville
- Export CSV
- Suppression

---

#### **MunicipalAdmins.tsx** (~210 lignes)

**Rôle :** Liste des municipal admins

**Fonctionnalités :**
- Liste par commune
- Permissions
- Activation/Désactivation

---

### **3.6 Paramètres**

#### **Parametres.tsx** (~340 lignes)

**Rôle :** Configuration de l'application

**Sections :**
1. **Catégories** → Ajouter/modifier/supprimer catégories
2. **Villes** → Gérer les villes actives
3. **Général** → Options globales

**Extrait :**

```tsx
const [categories, setCategories] = useState([
  { id: 1, name: "Voirie", icon: "road" },
  { id: 2, name: "Assainissement", icon: "drain" },
  // ...
]);

const addCategory = async (name, icon) => {
  await fetch('http://localhost:3001/categories', {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ name, icon })
  });
  toast.success("Catégorie ajoutée");
  loadCategories();
};
```

---

## 🔄 **FLUX COMPLET**

### **1. Connexion**

```
User → /superadmin
     ↓
[SuperAdminLogin.tsx]
     ↓
Saisie email/password
     ↓
POST /auth/signin
     ↓
Backend retourne { role: "super_admin", token: "..." }
     ↓
useSuperAdminAuth vérifie role === "super_admin"
     ↓
Stockage: admin_token, admin_user, admin_role
     ↓
navigate("/superadmin/dashboard")
     ↓
[Dashboard.tsx] s'affiche
```

### **2. Navigation**

```
Dashboard
   ↓
Clique "Signalements" dans sidebar
   ↓
navigate("/superadmin/signalements")
   ↓
[Signalements.tsx] s'affiche
   ↓
Clique sur un signalement
   ↓
navigate("/superadmin/signalements/:id")
   ↓
[SignalementDetail.tsx] s'affiche
```

---

## 📊 **STATISTIQUES GLOBALES**

| Catégorie | Nombre | Total Lignes |
|-----------|--------|--------------|
| **Hooks** | 1 | ~110 |
| **Components** | 3 | ~300 |
| **Pages** | 11 | ~3,500 |
| **Total** | **15** | **~3,910** |

---

## 🎯 **RÉCAPITULATIF PAR FONCTION**

### **🔐 Authentication**
- `Login.tsx` → Connexion sécurisée

### **📊 Dashboard & Stats**
- `Dashboard.tsx` → Vue générale
- `Statistiques.tsx` → Stats avancées
- `StatCard.tsx` → Composant cartes

### **📝 Gestion Signalements**
- `Signalements.tsx` → Liste + filtres
- `SignalementDetail.tsx` → Détail + actions

### **👥 Gestion Utilisateurs**
- `Utilisateurs.tsx` → Management global
- `Citoyens.tsx` → Citoyens
- `MunicipalAdmins.tsx` → Municipal admins
- `Directeurs.tsx` → Directeurs
- `DirecteurDetail.tsx` → Détail directeur

### **⚙️ Configuration**
- `Parametres.tsx` → Catégories + villes

---

**Fin de la documentation complète du module Super Admin !** 📁✨
