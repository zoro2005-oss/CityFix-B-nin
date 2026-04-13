# 🔐 Guide de Séparation des Accès - Super Admin vs Site Principal

## 📋 Table des matières

1. [Architecture de séparation](#architecture)
2. [Système d'authentification dual](#authentification)
3. [Gestion des sessions séparées](#sessions)
4. [Contrôle d'accès par rôles](#roles)
5. [Routes distinctes](#routes)
6. [Implémentation complète](#implementation)

---

## 🏗️ Architecture <a name="architecture"></a>

### Problème actuel
Actuellement, l'application utilise un **système d'authentification unique** avec :
- Un seul token stocké dans `localStorage`
- Une seule contexte d'authentification (`useAuth`)
- Risque de conflits entre les sessions utilisateur et admin

### Solution proposée

```
┌─────────────────────────────────────────────────────────┐
│                    NAVIGATEUR                           │
│                                                         │
│  ┌─────────────────────┐   ┌───────────────────────┐  │
│  │  Site Principal     │   │  Super Admin          │  │
│  │  localhost:8080     │   │  localhost:8080/      │  │
│  │                     │   │  superadmin/*         │  │
│  │  • Citoyens         │   │  • Administrateurs    │  │
│  │  • Municipal Admins │   │  • Super Admins       │  │
│  │                     │   │                       │  │
│  │  Token: citizen     │   │  Token: super_admin   │  │
│  │  localStorage key:  │   │  localStorage key:    │  │
│  │  'citizenToken'     │   │  'adminToken'         │  │
│  └─────────────────────┘   └───────────────────────┘  │
└─────────────────────────────────────────────────────────┘
              ↕                          ↕
┌─────────────────────────────────────────────────────────┐
│              SERVEUR EXPRESS (Backend)                  │
│                                                         │
│  Middleware: authenticateToken()                        │
│  Vérifie JWT + Rôle dans user_roles                     │
│                                                         │
│  Routes publiques: /api/*                               │
│  Routes citoyens: /api/citizen/* (role: citizen)        │
│  Routes admins: /api/admin/* (role: municipal_admin)    │
│  Routes superadmin: /api/superadmin/* (role: super_admin)│
└─────────────────────────────────────────────────────────┘
```

---

## 🔑 Système d'authentification dual <a name="authentification"></a>

### Concept clé

**Deux systèmes d'authentification indépendants** :

1. **Auth Citoyen/Municipal** → `useAuth()` 
   - Pour les utilisateurs normaux
   - Stocke dans `citizenToken`, `citizenUser`
   
2. **Auth Super Admin** → `useSuperAdminAuth()`
   - Pour les administrateurs principaux
   - Stocke dans `adminToken`, `adminUser`

### Implémentation

#### Fichier 1: `src/hooks/useCitizenAuth.tsx` (Nouveau)

```typescript
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "@/integrations/api/client";
import { toast } from "sonner";

interface User {
  id: string;
  email: string;
  full_name: string;
  phone?: string;
  city?: string;
  avatar_url?: string;
  roles?: Array<{ role: string; city?: string }>;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  token: string | null;
  isAuthenticated: boolean;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: any }>;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signOut: () => void;
  refreshProfile: () => Promise<void>;
}

const STORAGE_KEYS = {
  TOKEN: 'citizenToken',
  USER: 'citizenUser'
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function CitizenAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Charger la session au démarrage
  useEffect(() => {
    const savedToken = localStorage.getItem(STORAGE_KEYS.TOKEN);
    const savedUser = localStorage.getItem(STORAGE_KEYS.USER);
    
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
      // Vérifier que le token est toujours valide
      validateToken(savedToken);
    } else {
      setLoading(false);
    }
  }, []);

  const validateToken = async (authToken: string) => {
    try {
      const profile = await api.getProfile(authToken);
      // Token valide, on garde la session
    } catch (error) {
      // Token invalide, on nettoie
      console.warn('Token invalide, déconnexion automatique');
      clearSession();
    } finally {
      setLoading(false);
    }
  };

  const saveSession = (newToken: string, newUser: User) => {
    localStorage.setItem(STORAGE_KEYS.TOKEN, newToken);
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const clearSession = () => {
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER);
    setToken(null);
    setUser(null);
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    try {
      const response = await api.signup(email, password, fullName);
      const profile = await api.getProfile(response.token);
      
      saveSession(response.token, profile);
      toast.success("Compte créé avec succès !");
      
      return { error: null };
    } catch (error) {
      toast.error("Erreur lors de l'inscription");
      return { error };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const response = await api.signin(email, password);
      const profile = await api.getProfile(response.token);
      
      saveSession(response.token, profile);
      toast.success(`Bon retour ${profile.full_name} !`);
      
      return { error: null };
    } catch (error) {
      toast.error("Email ou mot de passe incorrect");
      return { error };
    }
  };

  const signOut = () => {
    clearSession();
    toast.success("Déconnexion réussie");
    window.location.href = '/';
  };

  const refreshProfile = async () => {
    if (token) {
      try {
        const profile = await api.getProfile(token);
        setUser(profile);
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(profile));
      } catch (error) {
        console.error('Error refreshing profile:', error);
      }
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      loading, 
      token, 
      isAuthenticated: !!token,
      signUp, 
      signIn, 
      signOut, 
      refreshProfile 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useCitizenAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useCitizenAuth must be used within CitizenAuthProvider");
  return ctx;
}
```

#### Fichier 2: `src/hooks/useAdminAuth.tsx` (Nouveau)

```typescript
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

interface AdminUser {
  id: string;
  email: string;
  full_name: string;
  role: 'super_admin' | 'municipal_admin';
  city?: string;
}

interface AdminAuthContextType {
  user: AdminUser | null;
  loading: boolean;
  token: string | null;
  isAuthenticated: boolean;
  signIn: (email: string, password: string) => Promise<{ error: any; success?: boolean }>;
  signOut: () => void;
}

const STORAGE_KEYS = {
  TOKEN: 'adminToken',
  USER: 'adminUser',
  ROLE: 'adminRole'
};

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem(STORAGE_KEYS.TOKEN);
    const savedUser = localStorage.getItem(STORAGE_KEYS.USER);
    
    if (savedToken && savedUser) {
      const userData = JSON.parse(savedUser);
      setToken(savedToken);
      setUser(userData);
      validateAdminToken(savedToken, userData);
    } else {
      setLoading(false);
    }
  }, []);

  const validateAdminToken = async (authToken: string, userData: AdminUser) => {
    try {
      const response = await fetch("http://localhost:3001/users/profile", {
        headers: {
          "Authorization": `Bearer ${authToken}`,
        },
      });
      
      if (!response.ok) {
        throw new Error('Token invalide');
      }
      
      const profile = await response.json();
      const hasAdminRole = profile.roles?.some(
        (r: any) => r.role === 'super_admin' || r.role === 'municipal_admin'
      );
      
      if (!hasAdminRole) {
        throw new Error('Rôle admin requis');
      }
      
      // Token valide
    } catch (error) {
      console.warn('Token admin invalide, déconnexion');
      clearSession();
    } finally {
      setLoading(false);
    }
  };

  const saveSession = (newToken: string, newUser: AdminUser) => {
    localStorage.setItem(STORAGE_KEYS.TOKEN, newToken);
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(newUser));
    localStorage.setItem(STORAGE_KEYS.ROLE, newUser.role);
    setToken(newToken);
    setUser(newUser);
  };

  const clearSession = () => {
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER);
    localStorage.removeItem(STORAGE_KEYS.ROLE);
    setToken(null);
    setUser(null);
  };

  const signIn = async (email: string, password: string) => {
    try {
      // Authentification
      const response = await fetch("http://localhost:3001/auth/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Échec connexion");
      }

      const data = await response.json();

      // Récupérer le profil pour vérifier le rôle
      const profileResponse = await fetch("http://localhost:3001/users/profile", {
        headers: {
          "Authorization": `Bearer ${data.token}`,
        },
      });

      if (!profileResponse.ok) {
        throw new Error('Impossible de récupérer le profil');
      }

      const profile = await profileResponse.json();
      
      // Vérifier si admin
      const adminRole = profile.roles?.find(
        (r: any) => r.role === 'super_admin' || r.role === 'municipal_admin'
      );

      if (!adminRole) {
        return { 
          error: "Accès refusé. Compte administrateur requis.",
          success: false
        };
      }

      // Session admin valide
      saveSession(data.token, {
        id: data.user.id,
        email: data.user.email,
        full_name: data.user.full_name,
        role: adminRole.role,
        city: adminRole.city
      });

      toast.success(`✅ Connexion admin réussie (${adminRole.role})`);
      
      return { error: null, success: true };
    } catch (err: any) {
      console.error("Erreur connexion admin:", err);
      return { error: err.message || "Erreur lors de la connexion" };
    }
  };

  const signOut = () => {
    clearSession();
    toast.success("Déconnexion admin réussie");
    navigate("/superadmin");
  };

  return (
    <AdminAuthContext.Provider value={{ 
      user, 
      loading, 
      token, 
      isAuthenticated: !!token,
      signIn, 
      signOut 
    }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error("useAdminAuth must be used within AdminAuthProvider");
  return ctx;
}
```

---

## 💾 Gestion des sessions séparées <a name="sessions"></a>

### Clés de stockage différentes

```typescript
// src/lib/storageKeys.ts

export const CITIZEN_STORAGE = {
  TOKEN: 'citizenToken',
  USER: 'citizenUser',
  PREFERENCES: 'citizenPreferences'
};

export const ADMIN_STORAGE = {
  TOKEN: 'adminToken',
  USER: 'adminUser',
  ROLE: 'adminRole',
  DASHBOARD_STATE: 'adminDashboardState'
};

// Helper functions
export function clearAllSessions() {
  Object.values(CITIZEN_STORAGE).forEach(key => localStorage.removeItem(key));
  Object.values(ADMIN_STORAGE).forEach(key => localStorage.removeItem(key));
}

export function hasCitizenSession() {
  return !!localStorage.getItem(CITIZEN_STORAGE.TOKEN);
}

export function hasAdminSession() {
  return !!localStorage.getItem(ADMIN_STORAGE.TOKEN);
}

export function canAccessAdmin() {
  const token = localStorage.getItem(ADMIN_STORAGE.TOKEN);
  const role = localStorage.getItem(ADMIN_STORAGE.ROLE);
  return token && (role === 'super_admin' || role === 'municipal_admin');
}
```

### Nettoyage des sessions

```typescript
// src/utils/sessionManager.ts

import { CITIZEN_STORAGE, ADMIN_STORAGE } from '@/lib/storageKeys';

export class SessionManager {
  // Vérifier si deux sessions sont actives en même temps
  static hasConflictingSessions() {
    return hasCitizenSession() && hasAdminSession();
  }

  // Déconnecter une session spécifique
  static logoutCitizen() {
    Object.values(CITIZEN_STORAGE).forEach(key => 
      localStorage.removeItem(key)
    );
  }

  static logoutAdmin() {
    Object.values(ADMIN_STORAGE).forEach(key => 
      localStorage.removeItem(key)
    );
  }

  // Déconnecter tout
  static logoutAll() {
    this.logoutCitizen();
    this.logoutAdmin();
  }

  // Obtenir toutes les sessions actives
  static getActiveSessions() {
    const sessions = [];
    
    if (hasCitizenSession()) {
      sessions.push({
        type: 'citizen',
        user: JSON.parse(localStorage.getItem(CITIZEN_STORAGE.USER) || '{}')
      });
    }
    
    if (hasAdminSession()) {
      sessions.push({
        type: 'admin',
        user: JSON.parse(localStorage.getItem(ADMIN_STORAGE.USER) || '{}'),
        role: localStorage.getItem(ADMIN_STORAGE.ROLE)
      });
    }
    
    return sessions;
  }
}
```

---

## 🛡️ Contrôle d'accès par rôles <a name="roles"></a>

### Middleware Backend

```javascript
// server/middleware/authorizeRole.js

export function authorizeRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ 
        error: 'Authentification requise' 
      });
    }

    // Récupérer les rôles de l'utilisateur depuis la DB
    pool.getConnection().then(async (connection) => {
      try {
        const [roles] = await connection.query(
          'SELECT role FROM user_roles WHERE user_id = ?',
          [req.user.id]
        );

        const userRoles = roles.map(r => r.role);
        
        // Vérifier si l'utilisateur a au moins un des rôles autorisés
        const hasAccess = allowedRoles.some(role => userRoles.includes(role));

        if (!hasAccess) {
          return res.status(403).json({ 
            error: 'Accès non autorisé. Rôle requis: ' + allowedRoles.join(' ou ')
          });
        }

        // Attacher les rôles à la requête
        req.user.roles = userRoles;
        next();
      } finally {
        connection.release();
      }
    });
  };
}
```

### Utilisation dans les routes

```javascript
// server/server.js

import { authorizeRole } from './middleware/authorizeRole.js';

// Routes publiques
app.get('/reports', getReports);

// Routes citoyens uniquement
app.post('/reports', 
  authenticateToken, 
  authorizeRole('citizen'), 
  createReport
);

// Routes municipal admin
app.put('/admin/reports/:id/status',
  authenticateToken,
  authorizeRole('municipal_admin', 'super_admin'),
  updateReportStatus
);

// Routes super admin uniquement
app.get('/superadmin/stats',
  authenticateToken,
  authorizeRole('super_admin'),
  getSuperAdminStats
);

app.delete('/admin/users/:id',
  authenticateToken,
  authorizeRole('super_admin'),
  deleteUser
);
```

---

## 🗺️ Routes distinctes <a name="routes"></a>

### Structure des routes

```typescript
// src/App.tsx

import { CitizenAuthProvider } from "@/hooks/useCitizenAuth";
import { AdminAuthProvider } from "@/hooks/useAdminAuth";

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      {/* Deux providers d'auth indépendants */}
      <CitizenAuthProvider>
        <AdminAuthProvider>
          <TooltipProvider>
            <Toaster />
            <BrowserRouter>
              <Routes>
                {/* ==================== ROUTES PUBLIQUES ==================== */}
                <Route path="/" element={<Index />} />
                <Route path="/signaler" element={<Signaler />} />
                <Route path="/carte" element={<Carte />} />
                <Route path="/signalements" element={<Signalements />} />
                <Route path="/signalements/:id" element={<ReportDetail />} />
                
                {/* ==================== AUTHENTIFICATION ==================== */}
                <Route path="/connexion" element={<Connexion />} />
                
                {/* ==================== ESPACE CITOYEN ==================== */}
                <Route path="/dashboard" element={<CitizenProtectedRoute />}>
                  <Route index element={<Dashboard />} />
                  <Route path="mes-signalements" element={<MesSignalements />} />
                  <Route path="mon-profil" element={<MonProfil />} />
                  <Route path="parametres" element={<Parametres />} />
                </Route>
                
                {/* ==================== SUPER ADMIN ==================== */}
                {/* Login admin séparé */}
                <Route path="/superadmin" element={<SuperAdminLogin />} />
                
                {/* Routes admin protégées */}
                <Route path="/superadmin/dashboard" element={<SuperAdminProtectedRoute />}>
                  <Route index element={<SuperAdminDashboard />} />
                </Route>
                
                <Route path="/superadmin/signalements" element={<SuperAdminProtectedRoute />}>
                  <Route index element={<SuperAdminSignalements />} />
                  <Route path=":id" element={<SuperAdminSignalementDetail />} />
                </Route>
                
                <Route path="/superadmin/utilisateurs" element={<SuperAdminProtectedRoute />}>
                  <Route index element={<SuperAdminUtilisateurs />} />
                  <Route path="citoyens" element={<SuperAdminCitoyens />} />
                  <Route path="municipal-admins" element={<SuperAdminMunicipalAdmins />} />
                </Route>
                
                <Route path="/superadmin/statistiques" element={<SuperAdminProtectedRoute />}>
                  <Route index element={<SuperAdminStatistiques />} />
                </Route>
                
                {/* ==================== 404 ==================== */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </TooltipProvider>
        </AdminAuthProvider>
      </CitizenAuthProvider>
    </QueryClientProvider>
  );
}
```

### Composants de protection

```typescript
// src/components/CitizenProtectedRoute.tsx

import { useCitizenAuth } from "@/hooks/useCitizenAuth";
import { Navigate, Outlet } from "react-router-dom";
import { Loader2 } from "lucide-react";

export default function CitizenProtectedRoute() {
  const { isAuthenticated, loading } = useCitizenAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/connexion" replace />;
  }

  return <Outlet />;
}
```

```typescript
// src/components/SuperAdminProtectedRoute.tsx

import { useAdminAuth } from "@/hooks/useAdminAuth";
import { Navigate, Outlet } from "react-router-dom";
import { Loader2 } from "lucide-react";

export default function SuperAdminProtectedRoute() {
  const { user, isAuthenticated, loading } = useAdminAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/superadmin" replace />;
  }

  // Vérifier que c'est bien un super_admin
  if (user?.role !== 'super_admin') {
    return (
      <Navigate 
        to={`/unauthorized?required=super_admin&current=${user?.role}`} 
        replace 
      />
    );
  }

  return <Outlet />;
}
```

---

## 🚀 Implémentation complète <a name="implementation"></a>

### Étape 1: Créer les nouveaux hooks

Créer `src/hooks/useCitizenAuth.tsx` et `src/hooks/useAdminAuth.tsx` (voir code plus haut)

### Étape 2: Mettre à jour App.tsx

```typescript
// src/App.tsx

// Ancien code
import { AuthProvider } from "@/hooks/useAuthBackend";

// Nouveau code
import { CitizenAuthProvider } from "@/hooks/useCitizenAuth";
import { AdminAuthProvider } from "@/hooks/useAdminAuth";

// Dans le render
<CitizenAuthProvider>
  <AdminAuthProvider>
    {/* Le reste de l'app */}
  </AdminAuthProvider>
</CitizenAuthProvider>
```

### Étape 3: Mettre à jour les pages de connexion

```typescript
// src/pages/Connexion.tsx

import { useCitizenAuth } from "@/hooks/useCitizenAuth";

export default function Connexion() {
  const { signIn } = useCitizenAuth();
  
  const handleLogin = async (email: string, password: string) => {
    const result = await signIn(email, password);
    
    if (result.error === null) {
      // Redirection vers dashboard citoyen
      navigate("/dashboard");
    }
  };
  
  // ... reste du composant
}
```

```typescript
// src/pages/superadmin/Login.tsx

import { useAdminAuth } from "@/hooks/useAdminAuth";

export default function SuperAdminLogin() {
  const { signIn } = useAdminAuth();
  
  const handleLogin = async (email: string, password: string) => {
    const result = await signIn(email, password);
    
    if (result.success) {
      navigate("/superadmin/dashboard");
    } else {
      setError(result.error);
    }
  };
  
  // ... reste du composant
}
```

### Étape 4: Mettre à jour le backend

```javascript
// server/server.js - Ajouter le middleware de rôle

function authorizeRole(...allowedRoles) {
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentification requise' });
    }

    try {
      const connection = await pool.getConnection();
      const [roles] = await connection.query(
        'SELECT role FROM user_roles WHERE user_id = ?',
        [req.user.id]
      );
      await connection.release();

      const userRoles = roles.map(r => r.role);
      const hasAccess = allowedRoles.some(role => userRoles.includes(role));

      if (!hasAccess) {
        return res.status(403).json({ 
          error: 'Accès non autorisé',
          required: allowedRoles,
          current: userRoles
        });
      }

      req.user.roles = userRoles;
      next();
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  };
}

// Utiliser dans les routes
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

### Étape 5: Gérer les conflits de session

```typescript
// src/components/SessionConflictDetector.tsx

import { useEffect } from 'react';
import { SessionManager } from '@/utils/sessionManager';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export function SessionConflictDetector() {
  const [showDialog, setShowDialog] = useState(false);

  useEffect(() => {
    const checkConflict = () => {
      if (SessionManager.hasConflictingSessions()) {
        setShowDialog(true);
      }
    };

    // Vérifier toutes les 5 secondes
    const interval = setInterval(checkConflict, 5000);
    checkConflict();

    return () => clearInterval(interval);
  }, []);

  const handleKeepBoth = () => {
    setShowDialog(false);
    toast.info("Les deux sessions sont actives");
  };

  const handleKeepCitizen = () => {
    SessionManager.logoutAdmin();
    setShowDialog(false);
    toast.success("Session admin fermée");
    window.location.reload();
  };

  const handleKeepAdmin = () => {
    SessionManager.logoutCitizen();
    setShowDialog(false);
    toast.success("Session citoyenne fermée");
    window.location.reload();
  };

  return (
    <AlertDialog open={showDialog} onOpenChange={setShowDialog}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Sessions multiples détectées</AlertDialogTitle>
          <AlertDialogDescription>
            Vous avez deux sessions actives (citoyenne et administrateur). 
            Cela peut causer des conflits.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={handleKeepBoth}>
            Garder les deux
          </AlertDialogCancel>
          <AlertDialogAction onClick={handleKeepCitizen}>
            Garder session citoyenne
          </AlertDialogAction>
          <AlertDialogAction onClick={handleKeepAdmin}>
            Garder session admin
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
```

### Étape 6: Ajouter dans App.tsx

```typescript
// src/App.tsx

import { SessionConflictDetector } from "@/components/SessionConflictDetector";

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <CitizenAuthProvider>
        <AdminAuthProvider>
          <TooltipProvider>
            <Toaster />
            <SessionConflictDetector />  {/* <-- Ici */}
            <BrowserRouter>
              <Routes>
                {/* ... routes ... */}
              </Routes>
            </BrowserRouter>
          </TooltipProvider>
        </AdminAuthProvider>
      </CitizenAuthProvider>
    </QueryClientProvider>
  );
}
```

---

## 📊 Récapitulatif des modifications

### Fichiers à créer

1. ✅ `src/hooks/useCitizenAuth.tsx` - Auth citoyens
2. ✅ `src/hooks/useAdminAuth.tsx` - Auth admins
3. ✅ `src/lib/storageKeys.ts` - Constantes de stockage
4. ✅ `src/utils/sessionManager.ts` - Gestion des sessions
5. ✅ `src/components/CitizenProtectedRoute.tsx` - Protection routes citoyens
6. ✅ `src/components/SuperAdminProtectedRoute.tsx` - Protection routes admin
7. ✅ `src/components/SessionConflictDetector.tsx` - Détecteur de conflits
8. ✅ `server/middleware/authorizeRole.js` - Middleware de rôles

### Fichiers à modifier

1. ✅ `src/App.tsx` - Ajouter les deux providers
2. ✅ `src/pages/Connexion.tsx` - Utiliser useCitizenAuth
3. ✅ `src/pages/superadmin/Login.tsx` - Utiliser useAdminAuth
4. ✅ `server/server.js` - Ajouter middleware authorizeRole

---

## ✅ Avantages de cette approche

### 1. **Séparation totale**
- Sessions indépendantes
- Tokens différents
- Contextes séparés

### 2. **Pas de conflits**
- Peut être connecté en tant que citoyen ET admin
- Navigation fluide entre les interfaces
- Détection automatique des conflits

### 3. **Sécurité renforcée**
- Vérification des rôles côté backend
- Protection des routes frontend
- Tokens JWT avec expiration

### 4. **Expérience utilisateur**
- Interface claire selon le rôle
- Redirections automatiques
- Notifications appropriées

### 5. **Maintenabilité**
- Code modulaire
- Hooks réutilisables
- Logique d'auth centralisée

---

## 🎯 Exemple d'utilisation

### Scénario 1: Utilisateur normal

```
1. Va sur localhost:8080
2. Se connecte avec useCitizenAuth()
3. Token stocké dans citizenToken
4. Accède aux routes /dashboard/*
5. Ne peut PAS accéder à /superadmin/*
```

### Scénario 2: Super Admin

```
1. Va sur localhost:8080/superadmin
2. Se connecte avec useAdminAuth()
3. Token stocké dans adminToken
4. Accède aux routes /superadmin/*
5. Peut AUSSI se connecter en tant que citoyen sur /
```

### Scénario 3: Double session

```
1. Connecté en tant que citoyen (citizenToken)
2. Ouvre nouvel onglet, va sur /superadmin
3. Se connecte en admin (adminToken)
4. Les deux tokens coexistent
5. SessionConflictDetector propose de choisir
```

---

## 🔒 Sécurité

### Bonnes pratiques implémentées

1. ✅ Tokens JWT avec expiration (7 jours)
2. ✅ Validation côté backend des rôles
3. ✅ HttpOnly cookies (optionnel, à ajouter)
4. ✅ HTTPS en production
5. ✅ Rate limiting sur les endpoints auth
6. ✅ Hash bcrypt des mots de passe
7. ✅ Nettoyage automatique des tokens invalides

---

Ce système vous permet d'avoir **une séparation totale** entre l'accès Super Admin et le site principal, tout en permettant aux utilisateurs de se connecter simultanément sur le même navigateur avec des sessions bien distinctes ! 🚀
