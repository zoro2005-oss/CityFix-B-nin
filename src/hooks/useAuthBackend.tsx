import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { useNavigate } from "react-router-dom";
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

interface DirectorRequest {
  id: string;
  category: string;
  department: string;
  commune: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  token: string | null;
  directorRequest: DirectorRequest | null;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: any }>;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signOut: () => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [directorRequest, setDirectorRequest] = useState<DirectorRequest | null>(null);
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
      
      // Vérifier si l'utilisateur a une demande de dirigeant
      try {
        const requestInfo = await api.getDirectorRequest(authToken);
        if (requestInfo.hasRequest) {
          setDirectorRequest(requestInfo.request);
        }
      } catch {
        // Pas de demande, c'est OK
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      // Token invalide, supprimer
      localStorage.removeItem('authToken');
      setToken(null);
    } finally {
      setLoading(false);
    }
  };

  const refreshProfile = async () => {
    if (token) {
      await loadUserProfile(token);
    }
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    try {
      const response = await api.signup(email, password, fullName);
      
      // Sauvegarder le token
      localStorage.setItem('authToken', response.token);
      setToken(response.token);
      
      // Charger le profil complet avec le rôle
      setLoading(true);
      await loadUserProfile(response.token);
      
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
      
      // Charger le profil complet avec le rôle
      setLoading(true);
      await loadUserProfile(response.token);
      
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  const signOut = () => {
    localStorage.removeItem('authToken');
    setToken(null);
    setUser(null);
    setDirectorRequest(null);
    // Redirection vers l'accueil
    window.location.href = '/';
  };

  return (
    <AuthContext.Provider value={{ user, loading, token, directorRequest, signUp, signIn, signOut, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
