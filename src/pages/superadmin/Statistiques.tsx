import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sidebar } from "@/components/layout/SuperAdminSidebar";
import { SuperAdminHeader } from "@/components/superadmin/SuperAdminHeader";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { StatCard } from "@/components/superadmin/StatCard";
import { fetchWithAuth, getAuthHeaders } from "@/utils/api";
import { 
  TrendingUp, 
  Users, 
  FileCheck, 
  MapPin,
  Menu,
  ArrowLeft
} from "lucide-react";
import { toast } from "sonner";

export default function SuperAdminStatistiques() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    const role = localStorage.getItem("admin_role");
    
    if (!token || role !== "super_admin") {
      navigate("/superadmin");
      return;
    }

    loadStats(token);
  }, [navigate]);

  const loadStats = async (token: string) => {
    try {
      const response = await fetchWithAuth("http://localhost:3001/admin/stats", {
        method: "GET"
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data);
      } else {
        toast.error("Impossible de charger les statistiques");
      }
    } catch (error) {
      console.error("Erreur chargement stats:", error);
      toast.error("Erreur de connexion au serveur");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    localStorage.removeItem("admin_role");
    localStorage.removeItem("userId");
    toast.success("Déconnexion réussie");
    navigate("/superadmin");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-muted/20 to-accent/10">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Chargement des statistiques...</p>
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
        {/* Header SuperAdmin avec barre de recherche */}
        <div className="flex-shrink-0">
          <SuperAdminHeader
            title="Statistiques"
            icon={<TrendingUp className="h-6 w-6 text-primary" />}
            showBackButton
            onBack={() => navigate("/superadmin/dashboard")}
            onMenuClick={() => setSidebarOpen(true)}
            onLogout={handleLogout}
          />
        </div>

        {/* Contenu principal */}
        <main className="flex-1 overflow-y-auto container mx-auto px-4 py-4 pt-0">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-4">
            <Card className="shadow-lg hover:shadow-xl transition-shadow border-primary/10">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Signalements
                </CardTitle>
                <div className="p-2 rounded-lg bg-gradient-to-br from-primary to-primary/90">
                  <FileCheck className="h-5 w-5 text-white" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats?.totalReports ?? 0}</div>
              </CardContent>
            </Card>

            <Card className="shadow-lg hover:shadow-xl transition-shadow border-primary/10">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Utilisateurs Actifs
                </CardTitle>
                <div className="p-2 rounded-lg bg-gradient-to-br from-info to-info/90">
                  <Users className="h-5 w-5 text-white" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats?.totalUsers ?? 0}</div>
              </CardContent>
            </Card>

            <Card className="shadow-lg hover:shadow-xl transition-shadow border-primary/10">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Municipal Admins
                </CardTitle>
                <div className="p-2 rounded-lg bg-gradient-to-br from-accent to-accent/90">
                  <MapPin className="h-5 w-5 text-white" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats?.municipalAdmins ?? 0}</div>
              </CardContent>
            </Card>

            <Card className="shadow-lg hover:shadow-xl transition-shadow border-primary/10">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Demandes Directeurs
                </CardTitle>
                <div className="p-2 rounded-lg bg-gradient-to-br from-success to-success/90">
                  <TrendingUp className="h-5 w-5 text-white" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats?.directorRequests ?? 0}</div>
              </CardContent>
            </Card>
          </div>

          {/* Statistiques détaillées */}
          <Card className="cf-card">
            <CardHeader>
              <CardTitle className="font-display">Répartition des Signalements</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">En attente</span>
                  <div className="flex items-center gap-4">
                    <div className="w-64 bg-gray-200 rounded-full h-2.5">
                      <div 
                        className="bg-warning h-2.5 rounded-full" 
                        style={{ width: `${((stats?.pendingReports ?? 0) / (stats?.totalReports ?? 1)) * 100}%` }}
                      ></div>
                    </div>
                    <span className="font-bold">{stats?.pendingReports ?? 0}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Confirmés</span>
                  <div className="flex items-center gap-4">
                    <div className="w-64 bg-gray-200 rounded-full h-2.5">
                      <div 
                        className="bg-secondary h-2.5 rounded-full" 
                        style={{ width: `${((stats?.confirmedReports ?? 0) / (stats?.totalReports ?? 1)) * 100}%` }}
                      ></div>
                    </div>
                    <span className="font-bold">{stats?.confirmedReports ?? 0}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Rejetés</span>
                  <div className="flex items-center gap-4">
                    <div className="w-64 bg-gray-200 rounded-full h-2.5">
                      <div 
                        className="bg-destructive h-2.5 rounded-full" 
                        style={{ width: `${((stats?.rejectedReports ?? 0) / (stats?.totalReports ?? 1)) * 100}%` }}
                      ></div>
                    </div>
                    <span className="font-bold">{stats?.rejectedReports ?? 0}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}
