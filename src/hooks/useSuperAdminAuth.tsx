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

// Clés localStorage EXCLUSIVES à l'admin — jamais utilisées par le citoyen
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
      // Appel au MÊME backend MySQL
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

      // Lire le rôle depuis la réponse OU depuis le token décodé
      const userRole = data.role || data.user?.role;

      // Autoriser UNIQUEMENT les super_admin
      if (userRole !== "super_admin") {
        setLoading(false);
        return { error: "Accès refusé. Ce compte n'est pas un super administrateur." };
      }

      // Sauvegarder uniquement dans les clés admin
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
    // Efface UNIQUEMENT les clés admin — ne touche JAMAIS aux clés citoyens
    localStorage.removeItem(KEYS.TOKEN);
    localStorage.removeItem(KEYS.USER);
    localStorage.removeItem(KEYS.ROLE);
    setAdmin(null);
    setToken(null);
    navigate("/superadmin");
  };

  const isAuthenticated = !!admin && !!token;

  return (
    <SuperAdminAuthContext.Provider value={{ admin, token, loading, isAuthenticated, signIn, signOut }}>
      {children}
    </SuperAdminAuthContext.Provider>
  );
}

export function useSuperAdminAuth() {
  const ctx = useContext(SuperAdminAuthContext);
  if (!ctx) throw new Error("useSuperAdminAuth must be used within SuperAdminAuthProvider");
  return ctx;
}
