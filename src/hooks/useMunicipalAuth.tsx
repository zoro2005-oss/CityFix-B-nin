import { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export interface MunicipalUser {
  id: string;
  email: string;
  full_name?: string;
  role?: "municipal_admin";
  phone?: string;
  city?: string;
  avatar_url?: string;
  category?: string;
}

interface MunicipalAuthContextType {
  municipal: MunicipalUser | null;
  token: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => void;
  updateMunicipal: (updates: Partial<MunicipalUser>) => void;
}

const MunicipalAuthContext = createContext<MunicipalAuthContextType | undefined>(undefined);
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

const KEYS = {
  TOKEN: "municipal_token",
  USER: "municipal_user",
  ROLE: "municipal_role",
};

export function MunicipalAuthProvider({ children }: { children: React.ReactNode }) {
  const [municipal, setMunicipal] = useState<MunicipalUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    try {
      const storedToken = sessionStorage.getItem(KEYS.TOKEN);
      const storedUser = sessionStorage.getItem(KEYS.USER);
      const storedRole = sessionStorage.getItem(KEYS.ROLE);

      if (storedToken && storedUser && storedRole === "municipal_admin") {
        setToken(storedToken);
        setMunicipal(JSON.parse(storedUser));
      } else {
        sessionStorage.removeItem(KEYS.TOKEN);
        sessionStorage.removeItem(KEYS.USER);
        sessionStorage.removeItem(KEYS.ROLE);
      }
    } catch {
      sessionStorage.removeItem(KEYS.TOKEN);
      sessionStorage.removeItem(KEYS.USER);
      sessionStorage.removeItem(KEYS.ROLE);
    } finally {
      setLoading(false);
    }
  }, []);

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

      const userRole = data.role || data.user?.role;
      if (userRole !== "municipal_admin") {
        setLoading(false);
        return { error: "Accès refusé. Ce compte n'est pas un administrateur municipal." };
      }

      sessionStorage.setItem(KEYS.TOKEN, data.token);
      sessionStorage.setItem(KEYS.USER, JSON.stringify(data.user));
      sessionStorage.setItem(KEYS.ROLE, "municipal_admin");
      setToken(data.token);
      setMunicipal(data.user);
      setLoading(false);
      navigate("/municipal/dashboard");
      return { error: null };
    } catch {
      setLoading(false);
      return { error: "Erreur réseau." };
    }
  };

  const updateMunicipal = (updates: Partial<MunicipalUser>) => {
    if (!municipal) return;
    const next = { ...municipal, ...updates };
    sessionStorage.setItem(KEYS.USER, JSON.stringify(next));
    setMunicipal(next);
  };

  const signOut = () => {
    sessionStorage.removeItem(KEYS.TOKEN);
    sessionStorage.removeItem(KEYS.USER);
    sessionStorage.removeItem(KEYS.ROLE);
    setMunicipal(null);
    setToken(null);
    navigate("/municipal/login");
  };

  return (
    <MunicipalAuthContext.Provider
      value={{ municipal, token, loading, isAuthenticated: !!municipal && !!token, signIn, signOut, updateMunicipal }}
    >
      {children}
    </MunicipalAuthContext.Provider>
  );
}

export function useMunicipalAuth() {
  const ctx = useContext(MunicipalAuthContext);
  if (!ctx) throw new Error("useMunicipalAuth must be used within MunicipalAuthProvider");
  return ctx;
}
