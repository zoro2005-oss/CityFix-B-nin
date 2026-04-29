import { createContext, useContext, useState } from "react";
import { useNavigate } from "react-router-dom";

export type CitizenRole = "citizen" | "municipal_admin" | "super_admin";

export interface CitizenUser {
  id: string;
  email: string;
  full_name?: string;
  role?: "citizen" | "municipal_admin" | "super_admin";
  phone?: string;
  city?: string;
  avatar_url?: string;
  category?: string;
}

interface CitizenAuthContextType {
  user: CitizenUser | null;
  role: CitizenRole | null;
  token: string | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: string | null }>;
  signOut: () => void;
}

const CitizenAuthContext = createContext<CitizenAuthContextType | undefined>(undefined);
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

// Clés localStorage EXCLUSIVES au citoyen — jamais utilisées par l'admin
const KEYS = {
  TOKEN: "citizen_token",
  USER:  "citizen_user",
  ROLE:  "citizen_role",
};

export function CitizenAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<CitizenUser | null>(() => {
    try {
      const stored = localStorage.getItem(KEYS.USER);
      return stored ? JSON.parse(stored) : null;
    } catch { return null; }
  });
  const [role, setRole] = useState<CitizenRole | null>(() =>
    localStorage.getItem(KEYS.ROLE) as CitizenRole | null
  );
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

      if (!res.ok) {
        setLoading(false);
        return { error: data.error || "Email ou mot de passe incorrect" };
      }

      // Bloquer les super_admin — ils ont leur propre espace
      if (data.role === "super_admin") {
        setLoading(false);
        return { error: "Ce compte administrateur doit se connecter via l'espace admin (/superadmin)." };
      }

      // Sauvegarder uniquement dans les clés citoyens
      localStorage.setItem(KEYS.TOKEN, data.token);
      localStorage.setItem(KEYS.USER, JSON.stringify(data.user));
      localStorage.setItem(KEYS.ROLE, data.role);
      setToken(data.token);
      setUser(data.user);
      setRole(data.role as CitizenRole);

      setLoading(false);
      navigate("/");
      return { error: null };
    } catch {
      setLoading(false);
      return { error: "Erreur réseau." };
    }
  };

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

      localStorage.setItem(KEYS.TOKEN, data.token);
      localStorage.setItem(KEYS.USER, JSON.stringify(data.user));
      localStorage.setItem(KEYS.ROLE, "citizen");
      setToken(data.token);
      setUser(data.user);
      setRole("citizen");

      setLoading(false);
      navigate("/");
      return { error: null };
    } catch {
      setLoading(false);
      return { error: "Erreur réseau." };
    }
  };

  const signOut = () => {
    // Efface UNIQUEMENT les clés citoyens — ne touche JAMAIS aux clés admin
    localStorage.removeItem(KEYS.TOKEN);
    localStorage.removeItem(KEYS.USER);
    localStorage.removeItem(KEYS.ROLE);
    setUser(null);
    setToken(null);
    setRole(null);
    navigate("/connexion");
  };

  return (
    <CitizenAuthContext.Provider value={{ user, role, token, loading, signIn, signUp, signOut }}>
      {children}
    </CitizenAuthContext.Provider>
  );
}

export function useCitizenAuth() {
  const ctx = useContext(CitizenAuthContext);
  if (!ctx) throw new Error("useCitizenAuth must be used within CitizenAuthProvider");
  return ctx;
}
