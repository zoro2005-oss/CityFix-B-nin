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
  MapPin,
  Mail,
  Calendar,
  Shield,
  LogOut
} from "lucide-react";
import { toast } from "sonner";

interface MunicipalAdmin {
  id: string;
  email: string;
  full_name?: string;
  created_at: string;
  city?: string;
}

export default function SuperAdminMunicipalAdmins() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [admins, setAdmins] = useState<MunicipalAdmin[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("authToken");
    const role = localStorage.getItem("userRole");
    
    if (!token || role !== "super_admin") {
      navigate("/superadmin");
      return;
    }

    loadAdmins(token);
  }, [navigate]);

  const loadAdmins = async (token: string) => {
    try {
      const response = await fetch("http://localhost:3001/admin/users/municipal-admins", {
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setAdmins(data);
      } else {
        toast.error("Impossible de charger les municipal admins");
      }
    } catch (error) {
      console.error("Erreur chargement admins:", error);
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
          <p className="text-muted-foreground">Chargement des administrateurs...</p>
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
            title="Administrateurs Municipaux"
            icon={<MapPin className="h-6 w-6 text-primary" />}
            showBackButton
            onBack={() => navigate("/superadmin/utilisateurs")}
            onMenuClick={() => setSidebarOpen(true)}
            onLogout={handleLogout}
          />
        </div>

        {/* Contenu principal */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 pt-4 bg-background">
          <div className="max-w-7xl mx-auto">
            <div className="mb-6 animate-fadeInUp">
              <h2 className="text-2xl font-bold text-foreground">Administrateurs Municipaux</h2>
              <p className="text-muted-foreground text-sm mt-1">
                {admins.length} admin{admins.length > 1 ? 's' : ''} inscrit{admins.length > 1 ? 's' : ''}
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 animate-fadeInUp delay-100">
              {admins.map((admin, idx) => (
                <ScrollReveal key={admin.id} delay={idx * 100}>
                  <Card className="cf-card cf-card-hover h-full">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-primary/10">
                        <MapPin className="h-5 w-5 text-purple-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{admin.full_name || 'Anonyme'}</CardTitle>
                        <p className="text-sm text-muted-foreground">{admin.email}</p>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Mail className="h-4 w-4" />
                      <span>{admin.email}</span>
                    </div>
                    {admin.city && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        <span>{admin.city}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>
                        {new Date(admin.created_at).toLocaleDateString('fr-FR')}
                      </span>
                    </div>
                    <Badge variant="secondary" className="mt-2">
                      <Shield className="h-3 w-3 mr-1" />
                      Admin Municipal
                    </Badge>
                  </div>
                </CardContent>
                  </Card>
                </ScrollReveal>
            ))}
          </div>

          {admins.length === 0 && (
            <div className="text-center py-12">
              <MapPin className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Aucun municipal admin inscrit</p>
            </div>
          )}
          </div>
        </main>
      </div>
    </div>
  );
}
