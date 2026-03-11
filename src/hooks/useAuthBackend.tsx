import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { api } from "@/integrations/api/client";

interface User {
  id: string;
  email: string;
  full_name: string;
  phone?: string;
  city?: string;
  avatar_url?: string;
  role?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  token: string | null;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: any }>;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Récupérer le token du localStorage au démarrage
  useEffect(() => {
    const savedToken = localStorage.getItem('authToken');
    if (savedToken) {
      setToken(savedToken);
      // Récupérer le profil utilisateur
      loadUserProfile(savedToken);
    } else {
      setLoading(false);
    }
  }, []);

  const loadUserProfile = async (authToken: string) => {
    try {
      const profile = await api.getProfile(authToken);
      setUser(profile);
    } catch (error) {
      console.error('Error loading profile:', error);
      // Token invalide, supprimer
      localStorage.removeItem('authToken');
      setToken(null);
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    try {
      const response = await api.signup(email, password, fullName);
      
      // Sauvegarder le token
      localStorage.setItem('authToken', response.token);
      setToken(response.token);
      setUser(response.user);
      
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const response = await api.signin(email, password);
      
      // Sauvegarder le token
      localStorage.setItem('authToken', response.token);
      setToken(response.token);
      setUser(response.user);
      
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  const signOut = () => {
    localStorage.removeItem('authToken');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, token, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
