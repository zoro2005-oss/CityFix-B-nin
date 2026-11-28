import { createContext, useContext, useState, useEffect } from "react";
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
  handleLogout: () => void;
}

const SuperAdminAuthContext = createContext<SuperAdminAuthContextType | undefined>(undefined);
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

const KEYS = {
  TOKEN: "admin_token",
  USER:  "admin_user",
  ROLE:  "admin_role",
};

export function SuperAdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true); // ← TRUE au départ !
  const navigate = useNavigate();

  // Initialisation : lire localStorage UNE SEULE FOIS au montage
  useEffect(() => {
    try {
      const storedToken = localStorage.getItem(KEYS.TOKEN);
      const storedUser = localStorage.getItem(KEYS.USER);
      const storedRole = localStorage.getItem(KEYS.ROLE);
      if (storedToken && storedUser && storedRole === 'super_admin') {
        setToken(storedToken);
        setAdmin(JSON.parse(storedUser));
      } else {
        // Nettoyer si rôle incorrect
        localStorage.removeItem(KEYS.TOKEN);
        localStorage.removeItem(KEYS.USER);
        localStorage.removeItem(KEYS.ROLE);
      }
    } catch {
      localStorage.removeItem(KEYS.TOKEN);
      localStorage.removeItem(KEYS.USER);
      localStorage.removeItem(KEYS.ROLE);
    } finally {
      setLoading(false); // ← Toujours false après init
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
      console.log("Réponse backend signin:", data);

      if (!res.ok) {
        setLoading(false);
        return { error: data.error || "Email ou mot de passe incorrect" };
      }

      const userRole = data.role || data.user?.role;
      if (userRole !== "super_admin") {
        setLoading(false);
        return { error: "Accès refusé. Ce compte n'est pas un super administrateur." };
      }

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
    localStorage.removeItem("authToken");
    localStorage.removeItem("userRole");
    localStorage.removeItem("userId");
    setAdmin(null);
    setToken(null);
    navigate("/superadmin/login");
  };

  const isAuthenticated = !!admin && !!token;

  return (
    <SuperAdminAuthContext.Provider value={{ admin, token, loading, isAuthenticated, signIn, signOut, handleLogout: signOut }}>
      {children}
    </SuperAdminAuthContext.Provider>
  );
}

export function useSuperAdminAuth() {
  const ctx = useContext(SuperAdminAuthContext);
  if (!ctx) throw new Error("useSuperAdminAuth must be used within SuperAdminAuthProvider");
  return ctx;
}

export const getAuthHeaders = () => {
  const token = localStorage.getItem('admin_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
};

export const fetchWithAuth = (url: string, options: RequestInit = {}) => {
  return fetch(url, {
    ...options,
    headers: {
      ...getAuthHeaders(),
      ...(options.headers as Record<string, string> || {})
    }
  });
};
