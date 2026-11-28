import { createContext, useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

// ── Types ──────────────────────────────────────────────────────────────────────

export type UserRole = "citizen" | "municipal_admin" | "super_admin";

export interface User {
  id: string;
  email: string;
  full_name?: string;
  role?: UserRole;
  phone?: string;
  city?: string;
}

interface AuthContextType {
  user: User | null;
  role: UserRole | null;
  token: string | null;
  loading: boolean;
  directorRequest?: any; // À implémenter plus tard si besoin
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: string | null }>;
  signOut: () => void;
  isSuperAdmin: () => boolean;
  isCitizen: () => boolean;
}

// ── Contexte ───────────────────────────────────────────────────────────────────

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

// ── Provider (UN SEUL pour toute l'app) ───────────────────────────────────────

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Lecture synchrone du localStorage pour éviter le flash au premier render
  const [user, setUser] = useState<User | null>(() => {
    try {
      const stored = localStorage.getItem("user");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [role, setRole] = useState<UserRole | null>(() => {
    return localStorage.getItem("role") as UserRole | null;
  });

  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem("token");
  });

  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // ── Connexion ────────────────────────────────────────────────────────────────
  const signIn = async (email: string, password: string) => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/auth/signin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setLoading(false);
        return { error: data.error || "Email ou mot de passe incorrect" };
      }

      // Récupérer le profil pour connaître le rôle
      const profileRes = await fetch(`${API_URL}/users/profile`, {
        headers: { "Authorization": `Bearer ${data.token}` },
      });

      let userRole: UserRole = "citizen";
      
      if (profileRes.ok) {
        const profile = await profileRes.json();
        const adminRole = profile.roles?.find(
          (r: any) => r.role === 'super_admin' || r.role === 'municipal_admin'
        );
        userRole = adminRole?.role || "citizen";
      }

      // Vérification : si on est sur /superadmin et que le rôle n'est pas super_admin
      if (window.location.pathname.includes("/superadmin") && userRole !== "super_admin") {
        setLoading(false);
        return { error: "Accès réservé aux super administrateurs" };
      }

      // Sauvegarder la session
      _saveSession(data.token, data.user, userRole);
      setLoading(false);

      // Redirection selon le rôle
      if (userRole === "super_admin") {
        navigate("/superadmin/dashboard");
      } else {
        navigate("/");
      }

      return { error: null };
    } catch {
      setLoading(false);
      return { error: "Erreur réseau. Vérifiez votre connexion." };
    }
  };

  // ── Inscription ──────────────────────────────────────────────────────────────
  const signUp = async (email: string, password: string, fullName: string) => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, full_name: fullName }),
      });

      const data = await res.json();

      if (!res.ok) {
        setLoading(false);
        return { error: data.error || "Erreur lors de l'inscription" };
      }

      _saveSession(data.token, data.user, "citizen");
      setLoading(false);
      navigate("/");
      return { error: null };
    } catch {
      setLoading(false);
      return { error: "Erreur réseau. Vérifiez votre connexion." };
    }
  };

  // ── Déconnexion ──────────────────────────────────────────────────────────────
  const signOut = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    setUser(null);
    setToken(null);
    setRole(null);
    navigate("/connexion");
  };

  // ── Helpers ──────────────────────────────────────────────────────────────────
  const isSuperAdmin = () => role === "super_admin";
  const isCitizen    = () => role === "citizen" || role === "municipal_admin" || role === null;

  // ── Sauvegarde session ───────────────────────────────────────────────────────
  const _saveSession = (tok: string, u: User, r: UserRole) => {
    localStorage.setItem("token", tok);
    localStorage.setItem("user", JSON.stringify(u));
    localStorage.setItem("role", r);
    setToken(tok);
    setUser(u);
    setRole(r);
  };

  return (
    <AuthContext.Provider value={{
      user, role, token, loading, directorRequest: undefined,
      signIn, signUp, signOut,
      isSuperAdmin, isCitizen,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

// ── Hook unique exporté ────────────────────────────────────────────────────────

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
