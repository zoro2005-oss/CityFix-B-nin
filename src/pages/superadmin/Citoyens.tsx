import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sidebar } from "@/components/layout/SuperAdminSidebar";
import { SuperAdminHeader } from "@/components/superadmin/SuperAdminHeader";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { 
  ArrowLeft,
  Menu,
  UserCheck,
  Mail,
  Calendar,
  Shield,
  LogOut
} from "lucide-react";
import { toast } from "sonner";

interface User {
  id: string;
  email: string;
  full_name?: string;
  created_at: string;
  city?: string;
}

export default function SuperAdminCitoyens() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [citizens, setCitizens] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("authToken");
    const role = localStorage.getItem("userRole");
    
    if (!token || role !== "super_admin") {
      navigate("/superadmin");
      return;
    }

    loadCitizens(token);
  }, [navigate]);

  const loadCitizens = async (token: string) => {
    try {
      const response = await fetch("http://localhost:3001/admin/users/citizens", {
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setCitizens(data);
      } else {
        toast.error("Impossible de charger les citoyens");
      }
    } catch (error) {
      console.error("Erreur chargement citoyens:", error);
      toast.error("Erreur de connexion au serveur");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("userRole");
    localStorage.removeItem("userId");
    toast.success("Déconnexion réussie");
    navigate("/superadmin");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-muted/30 to-accent/20">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Chargement des citoyens...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-accent/20 flex">
      {/* Sidebar */}
      <Sidebar 
        isOpen={sidebarOpen} 
        onClose={() => setSidebarOpen(false)} 
      />

      {/* Main Content */}
      <div className="flex-1 ml-0 lg:ml-64 transition-all duration-300 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex-shrink-0 animate-fadeInLeft delay-100">
          <SuperAdminHeader
            title="Citoyens Inscrits"
            icon={<UserCheck className="h-6 w-6 text-primary" />}
            showBackButton
            onBack={() => navigate("/superadmin/utilisateurs")}
            onMenuClick={() => setSidebarOpen(true)}
          />
        </div>

        {/* Contenu principal */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 pt-4 bg-background">
          <div className="max-w-7xl mx-auto">
            <div className="mb-6 animate-fadeInUp">
              <h2 className="text-2xl font-bold text-foreground">Citoyens Inscrits</h2>
              <p className="text-muted-foreground text-sm mt-1">
                {citizens.length} citoyen{citizens.length !== 1 ? 's' : ''} inscrit{citizens.length !== 1 ? 's' : ''}
              </p>
            </div>

            {citizens.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 bg-card rounded-xl shadow-sm border border-primary/20">
                <UserCheck className="h-16 w-16 text-muted-foreground mb-4" />
                <p className="text-muted-foreground text-lg font-medium">Aucun citoyen inscrit</p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 animate-fadeInUp delay-100">
                {citizens.map((citizen, idx) => (
                  <ScrollReveal key={citizen.id} delay={idx * 50}>
                    <Card className="cf-card cf-card-hover h-full">
                      <CardHeader>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="p-2 rounded-lg bg-primary/10 flex-shrink-0">
                              <UserCheck className="h-5 w-5 text-primary" />
                            </div>
                            <div className="min-w-0">
                              <CardTitle className="text-base truncate">
                                {citizen.full_name || 'Anonyme'}
                              </CardTitle>
                              <p className="text-xs text-muted-foreground truncate">
                                {citizen.email}
                              </p>
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3 text-sm">
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Mail className="h-4 w-4 flex-shrink-0 text-primary" />
                            <span className="truncate">{citizen.email}</span>
                          </div>
                          {citizen.city && (
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <Shield className="h-4 w-4 flex-shrink-0 text-primary" />
                              <span className="truncate">{citizen.city}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Calendar className="h-4 w-4 flex-shrink-0 text-primary" />
                            <span className="text-xs">
                              {new Date(citizen.created_at).toLocaleDateString('fr-FR')}
                            </span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </ScrollReveal>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
