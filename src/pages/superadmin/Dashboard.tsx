import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sidebar } from "@/components/layout/SuperAdminSidebar";
import { SuperAdminHeader } from "@/components/superadmin/SuperAdminHeader";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { StatCard } from "@/components/superadmin/StatCard";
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
  Database
} from "lucide-react";
import { toast } from "sonner";
import { useSuperAdminAuth } from "@/hooks/useSuperAdminAuth";
import { BarChart, Bar, PieChart, Pie, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from "recharts";

interface Stats {
  totalReports: number;
  pendingReports: number;
  confirmedReports: number;
  rejectedReports: number;
  totalUsers: number;
  municipalAdmins: number;
  directorRequests: number;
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
  const [chartData, setChartData] = useState<ChartData | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    // Si pas de token après le chargement, rediriger vers login
    if (!loading && !token) {
      console.warn("SuperAdminDashboard: Aucun token trouvé, redirection vers login");
      navigate("/superadmin/login");
      return;
    }

    if (!loading && token) {
      console.log("SuperAdminDashboard: Token trouvé, chargement des données");
      loadStats(token);
      loadChartData(token);
    }
  }, [token, loading, navigate]);

  const loadStats = async (token: string) => {
    try {
      // Vérifier que le token existe
      if (!token) {
        console.error("Token admin manquant");
        navigate("/superadmin/login");
        return;
      }

      console.log("Chargement des stats avec token:", token.substring(0, 20) + "...");
      
      const response = await fetch("http://localhost:3001/admin/stats", {
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      console.log("Réponse /admin/stats:", response.status, response.statusText);

      if (response.ok) {
        const data = await response.json();
        setStats(data);
      } else if (response.status === 403) {
        console.error("403 Forbidden - Token invalide ou rôle insuffisant");
        toast.error("Accès refusé. Veuillez vous reconnecter.");
        navigate("/superadmin/login");
      } else {
        toast.error("Impossible de charger les statistiques");
      }
    } catch (error) {
      console.error("Erreur chargement stats:", error);
      toast.error("Erreur de connexion au serveur");
    }
  };

  const loadChartData = async (token: string) => {
    try {
      // Données mockées pour l'exemple - à remplacer par des vraies données API
      const mockChartData: ChartData = {
        monthlyReports: [
          { month: 'Jan', count: 12 },
          { month: 'Fév', count: 19 },
          { month: 'Mar', count: 15 },
          { month: 'Avr', count: 25 },
          { month: 'Mai', count: 32 },
          { month: 'Juin', count: 28 },
        ],
        statusDistribution: [
          { name: 'En attente', value: stats?.pendingReports ?? 10 },
          { name: 'Confirmés', value: stats?.confirmedReports ?? 25 },
          { name: 'Rejetés', value: stats?.rejectedReports ?? 5 },
        ],
        monthlyUsers: [
          { month: 'Jan', count: 5 },
          { month: 'Fév', count: 8 },
          { month: 'Mar', count: 12 },
          { month: 'Avr', count: 15 },
          { month: 'Mai', count: 20 },
          { month: 'Juin', count: 18 },
        ],
      };
      setChartData(mockChartData);
    } catch (error) {
      console.error("Erreur chargement graphiques:", error);
    }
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
        
        {/* Header — fixé en haut */}
        <div className="flex-shrink-0 animate-fadeInLeft delay-100">
          <SuperAdminHeader
            title="Tableau de Bord"
            icon={<Shield className="h-6 w-6 text-white" />}
            onMenuClick={() => setSidebarOpen(true)}
            onLogout={signOut}
          />
        </div>

        {/* Seul le main scrolle */}
        <main className="flex-1 overflow-y-auto p-6">
          <div className="container mx-auto">
          {/* Statistiques principales */}
          <div className="animate-fadeInUp delay-200">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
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
                  value={stats?.confirmedReports ?? 0}
                  icon={CheckCircle}
                  color="green"
                />
              </div>
              <div className="animate-fadeInUp delay-600">
                <StatCard
                  title="Rejetés"
                  value={stats?.rejectedReports ?? 0}
                  icon={XCircle}
                  color="red"
                />
              </div>
            </div>
          </div>

          {/* Deuxième rangée de stats */}
          <div className="animate-fadeInUp delay-300">
            <div className="grid gap-6 md:grid-cols-3 mb-8">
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
                  value={stats?.municipalAdmins ?? 0}
                  icon={MapPin}
                  color="indigo"
                />
              </div>
              <div className="animate-fadeInUp delay-600">
                <StatCard
                  title="Demandes Directeurs"
                  value={stats?.directorRequests ?? 0}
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

          {/* Graphiques */}
          {chartData && (
            <>
              {/* Graphique en barres - Évolution des signalements */}
              <div className="animate-fadeInUp delay-400 mb-8">
                <Card className="shadow-lg border-primary/20 hover:shadow-xl transition-shadow">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart className="h-5 w-5 text-primary" />
                      Évolution des Signalements par Mois
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={chartData.monthlyReports}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="count" fill="#3b82f6" name="Signalements" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>

              {/* PieChart + LineChart côte à côte */}
              <div className="animate-fadeInUp delay-500">
                <div className="grid gap-6 md:grid-cols-2 mb-8">
                  {/* Répartition par statut */}
                  <Card className="shadow-lg border-primary/20 hover:shadow-xl transition-shadow">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <PieChart className="h-5 w-5 text-primary" />
                        Répartition par Statut
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                          <Pie
                            data={chartData.statusDistribution}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="value"
                          >
                            {chartData.statusDistribution?.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={['#fbbf24', '#22c55e', '#ef4444'][index % 3]} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>

                  {/* Évolution des inscriptions */}
                  <Card className="shadow-lg border-primary/20 hover:shadow-xl transition-shadow">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <TrendingUp className="h-5 w-5 text-primary" />
                        Évolution des Inscriptions
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={chartData.monthlyUsers}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="month" />
                          <YAxis />
                          <Tooltip />
                          <Legend />
                          <Line type="monotone" dataKey="count" stroke="#8b5cf6" strokeWidth={2} name="Inscriptions" />
                        </LineChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </>
          )}

          {/* Actions rapides */}
          <div className="animate-fadeInRight delay-600">
            <Card className="shadow-lg border-primary/20 hover:shadow-xl transition-shadow">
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
