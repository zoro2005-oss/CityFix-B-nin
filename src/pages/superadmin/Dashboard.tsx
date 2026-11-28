import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sidebar } from "@/components/layout/SuperAdminSidebar";
import { SuperAdminHeader } from "@/components/superadmin/SuperAdminHeader";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { StatCard } from "@/components/superadmin/StatCard";
import { fetchWithAuth } from "@/hooks/useSuperAdminAuth";
import { 
  Users, 
  FileCheck, 
  MapPin, 
  TrendingUp, 
  Shield,
  CheckCircle,
  XCircle,
  Clock,
  Menu,
  Database,
  AlertTriangle
} from "lucide-react";
import { toast } from "sonner";
import { useSuperAdminAuth } from "@/hooks/useSuperAdminAuth";
import { PieChart, Pie, Tooltip, ResponsiveContainer, Cell } from "recharts";

interface Stats {
  totalReports: number;
  pendingReports: number;
  inProgressReports: number;
  resolvedReports: number;
  totalUsers: number;
  pendingRequests: number;
  directorRequests?: number;
}

interface ChartData {
  monthlyReports?: { month: string; count: number }[];
  statusDistribution?: { name: string; value: number }[];
  monthlyUsers?: { month: string; count: number }[];
}

export default function SuperAdminDashboard() {
  const navigate = useNavigate();
  const { token, loading, signOut } = useSuperAdminAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const statusDistribution: ChartData["statusDistribution"] = [
    { name: "En attente", value: stats?.pendingReports ?? 0 },
    { name: "En cours", value: stats?.inProgressReports ?? 0 },
    { name: "Résolus", value: stats?.resolvedReports ?? 0 },
  ].filter((item) => item.value > 0);

  useEffect(() => {
    if (!loading && !token) {
      navigate("/superadmin/login");
      return;
    }

    if (!loading && token) {
      void loadStats();
    }
  }, [token, loading, navigate]);

  const loadStats = async () => {
    try {
      const response = await fetchWithAuth("http://localhost:3001/admin/stats", {
        method: "GET"
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data);
      } else if (response.status === 403) {
        console.error("403 Forbidden - Token invalide ou rôle insuffisant");
        localStorage.clear();
        toast.error("Accès refusé. Veuillez vous reconnecter.");
        window.location.href = "/superadmin/login";
      } else {
        toast.error("Impossible de charger les statistiques");
      }
    } catch (error) {
      console.error("Erreur chargement stats:", error);
      toast.error("Erreur de connexion au serveur");
    }
  };

  const handleLogout = () => {
    signOut();
    toast.success("Déconnexion réussie");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-muted/20 to-accent/10">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Chargement du dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gradient-to-br from-background via-muted/30 to-accent/20">
      
      {/* Sidebar — fixée */}
      <div className="animate-fadeInLeft">
        <Sidebar 
          isOpen={sidebarOpen} 
          onClose={() => setSidebarOpen(false)} 
          stats={stats || undefined}
        />
      </div>

      {/* Contenu principal */}
      <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
        
        {/* Header — fixed at top, visible on all screens */}
        <div className="flex-shrink-0 animate-fadeInLeft delay-100">
          <SuperAdminHeader
            title="Tableau de Bord"
            icon={<Shield className="h-6 w-6 text-primary" />}
            onMenuClick={() => setSidebarOpen(true)}
            onLogout={handleLogout}
          />
        </div>

        {/* Seul le main scrolle */}
        <main className="flex-1 overflow-y-auto p-4 bg-background">
          <div className="w-full max-w-7xl mx-auto px-2 sm:px-4">
          {/* Statistiques principales */}
          <div className="animate-fadeInUp delay-200">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-4">
              <div className="animate-fadeInUp delay-300">
                <StatCard
                  title="Signalements Totaux"
                  value={stats?.totalReports ?? 0}
                  icon={FileCheck}
                  color="blue"
                />
              </div>
              <div className="animate-fadeInUp delay-400">
                <StatCard
                  title="En Attente"
                  value={stats?.pendingReports ?? 0}
                  icon={Clock}
                  color="orange"
                />
              </div>
              <div className="animate-fadeInUp delay-500">
                <StatCard
                  title="Confirmés"
                  value={stats?.resolvedReports ?? 0}
                  icon={CheckCircle}
                  color="green"
                />
              </div>
              <div className="animate-fadeInUp delay-600">
                <StatCard
                  title="Rejetés"
                  value={stats?.inProgressReports ?? 0}
                  icon={XCircle}
                  color="red"
                />
              </div>
            </div>
          </div>

          {/* Deuxième rangée de stats */}
          <div className="animate-fadeInUp delay-300">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
              <div className="animate-fadeInUp delay-400">
                <StatCard
                  title="Utilisateurs Actifs"
                  value={stats?.totalUsers ?? 0}
                  icon={Users}
                  color="purple"
                />
              </div>
              <div className="animate-fadeInUp delay-500">
                <StatCard
                  title="Municipal Admins"
                  value={0}
                  icon={MapPin}
                  color="indigo"
                />
              </div>
              <div className="animate-fadeInUp delay-600">
                <StatCard
                  title="Demandes Directeurs"
                  value={stats?.pendingRequests ?? 0}
                  icon={TrendingUp}
                  color="teal"
                />
              </div>
              <div className="animate-fadeInUp delay-700 cursor-pointer" onClick={() => navigate("/superadmin/database")}>
                <StatCard
                  title="Voir Base de Données"
                  value={stats?.totalReports ?? 0}
                  icon={Database}
                  color="purple"
                />
              </div>
            </div>
          </div>

          {/* Répartition réelle par statut */}
          {statusDistribution.length > 0 && (
            <div className="animate-fadeInUp mb-8">
              <Card className="cf-card">
                <CardHeader>
                  <CardTitle>Répartition par statut</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={statusDistribution}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} : ${(percent * 100).toFixed(0)} %`}
                        outerRadius={90}
                        dataKey="value"
                      >
                        {statusDistribution.map((entry, index) => (
                          <Cell key={entry.name} fill={["hsl(var(--warning))", "hsl(var(--info))", "hsl(var(--primary))"][index % 3]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Actions rapides */}
          <div className="animate-fadeInRight delay-600">
            <Card className="cf-card cf-card-hover">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-primary" />
                  Gestion Principale
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-3">
                  <Button
                    onClick={() => navigate("/superadmin/signalements")}
                    className="h-16 text-base bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 shadow-md hover:shadow-lg transition-all"
                  >
                    <FileCheck className="h-5 w-5 mr-2" />
                    Gérer les Signalements
                  </Button>
                  <Button
                    onClick={() => navigate("/superadmin/directeurs")}
                    variant="outline"
                    className="h-16 text-base border-2 hover:bg-primary/10 transition-colors"
                  >
                    <Users className="h-5 w-5 mr-2" />
                    Demandes Directeurs
                  </Button>
                  <Button
                    onClick={() => navigate("/superadmin/database")}
                    variant="outline"
                    className="h-16 text-base border-2 hover:bg-accent/10 transition-colors"
                  >
                    <Database className="h-5 w-5 mr-2" />
                    Voir Base de Données
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
          </div>
        </main>
      </div>
    </div>
  );
}
