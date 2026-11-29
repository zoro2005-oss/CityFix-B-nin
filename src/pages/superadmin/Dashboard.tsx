import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SuperAdminLayout } from "@/components/superadmin/SuperAdminLayout";
import { AdminLoading } from "@/components/superadmin/SuperAdminUI";
import { StatCard } from "@/components/superadmin/StatCard";
import { StaggerContainer, StaggerItem } from "@/components/animations/ScrollReveal";
import { fetchWithAuth, useSuperAdminAuth } from "@/hooks/useSuperAdminAuth";
import {
  CheckCircle,
  Clock,
  Database,
  FileCheck,
  MapPin,
  RefreshCw,
  Shield,
  TrendingUp,
  Users,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

interface Stats {
  totalReports: number;
  pendingReports: number;
  inProgressReports: number;
  resolvedReports: number;
  confirmedReports?: number;
  rejectedReports?: number;
  totalUsers: number;
  municipalAdmins?: number;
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
  const { token, loading } = useSuperAdminAuth();
  const [stats, setStats] = useState<Stats | null>(null);

  const statusDistribution: ChartData["statusDistribution"] = [
    { name: "En attente", value: stats?.pendingReports ?? 0 },
    { name: "En cours", value: stats?.inProgressReports ?? 0 },
    { name: "Résolus", value: stats?.resolvedReports ?? 0 },
  ].filter((item) => item.value > 0);

  const loadStats = useCallback(async () => {
    try {
      const response = await fetchWithAuth(`${API_URL}/admin/stats`, {
        method: "GET",
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data);
      } else if (response.status === 403) {
        console.error("403 Forbidden - Token invalide ou rôle insuffisant");
        localStorage.removeItem("admin_token");
        localStorage.removeItem("admin_role");
        toast.error("Accès refusé. Veuillez vous reconnecter.");
        navigate("/superadmin/login");
      } else {
        toast.error("Impossible de charger les statistiques");
      }
    } catch (error) {
      console.error("Erreur chargement stats:", error);
      toast.error("Erreur de connexion au serveur");
    }
  }, [navigate]);

  useEffect(() => {
    if (!loading && !token) {
      navigate("/superadmin/login");
      return;
    }

    if (!loading && token) {
      void loadStats();
    }
  }, [token, loading, navigate, loadStats]);

  if (loading) {
    return <AdminLoading label="Chargement du tableau de bord..." />;
  }

  return (
    <SuperAdminLayout
      title="Tableau de Bord"
      subtitle="Vue d'ensemble des signalements, des comptes et de l'activité des municipalités."
      icon={Shield}
      eyebrow="Pilotage municipal"
      actions={
        <Button
          variant="outline"
          className="rounded-full border-primary/20 bg-primary/5 hover:bg-primary/10"
          onClick={() => void loadStats()}
        >
          <RefreshCw className="mr-2 h-4 w-4" aria-hidden="true" />
          Actualiser
        </Button>
      }
    >
      <div className="cf-page-sections space-y-8">
        <section>
          <h2 className="cf-section-title font-display">Vue d'ensemble</h2>
          <StaggerContainer className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StaggerItem>
              <StatCard
                title="Signalements Totaux"
                value={stats?.totalReports ?? 0}
                icon={FileCheck}
                color="blue"
              />
            </StaggerItem>
            <StaggerItem>
              <StatCard
                title="En Attente"
                value={stats?.pendingReports ?? 0}
                icon={Clock}
                color="orange"
              />
            </StaggerItem>
            <StaggerItem>
              <StatCard
                title="Confirmés"
                value={stats?.confirmedReports ?? stats?.resolvedReports ?? 0}
                icon={CheckCircle}
                color="green"
              />
            </StaggerItem>
            <StaggerItem>
              <StatCard
                title="Rejetés"
                value={stats?.rejectedReports ?? 0}
                icon={XCircle}
                color="red"
              />
            </StaggerItem>
          </StaggerContainer>
        </section>

        <section>
          <h2 className="cf-section-title font-display">Activité du réseau</h2>
          <StaggerContainer className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StaggerItem>
              <StatCard
                title="Utilisateurs Actifs"
                value={stats?.totalUsers ?? 0}
                icon={Users}
                color="purple"
              />
            </StaggerItem>
            <StaggerItem>
              <StatCard
                title="Admins Municipaux"
                value={stats?.municipalAdmins ?? 0}
                icon={MapPin}
                color="indigo"
              />
            </StaggerItem>
            <StaggerItem>
              <StatCard
                title="Demandes Directeurs"
                value={stats?.directorRequests ?? stats?.pendingRequests ?? 0}
                icon={TrendingUp}
                color="teal"
              />
            </StaggerItem>
            <StaggerItem>
              <StatCard
                title="Base de Données"
                value={stats?.totalReports ?? 0}
                icon={Database}
                color="purple"
                clickable
                onClick={() => navigate("/superadmin/database")}
              />
            </StaggerItem>
          </StaggerContainer>
        </section>

        {statusDistribution.length > 0 && (
          <section>
            <Card className="cf-card overflow-hidden rounded-[22px] border-primary/10 bg-gradient-to-br from-card via-card to-primary/[0.04] shadow-soft">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <TrendingUp className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <CardTitle className="font-display">Répartition par statut</CardTitle>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Répartition actuelle des signalements sur le territoire.
                    </p>
                  </div>
                </div>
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
                        <Cell
                          key={entry.name}
                          fill={["hsl(var(--warning))", "hsl(var(--info))", "hsl(var(--primary))"][index % 3]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: 16,
                        color: "hsl(var(--foreground))",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </section>
        )}

        <section>
          <Card className="cf-card cf-card-hover rounded-[28px] border-primary/10 bg-gradient-to-br from-card via-card to-secondary/[0.06] shadow-soft">
            <CardHeader>
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-secondary/15 text-secondary">
                  <Shield className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <CardTitle className="font-display">Gestion Principale</CardTitle>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Accédez rapidement aux espaces de suivi et d'administration.
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <Button
                  onClick={() => navigate("/superadmin/signalements")}
                  className="h-16 rounded-2xl text-base bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 shadow-soft hover:shadow-lift transition-all"
                >
                  <FileCheck className="h-5 w-5 mr-2" aria-hidden="true" />
                  Gérer les Signalements
                </Button>
                <Button
                  onClick={() => navigate("/superadmin/directeurs")}
                  variant="outline"
                  className="h-16 rounded-2xl text-base border-2 border-primary/20 hover:bg-primary/10 transition-colors"
                >
                  <Users className="h-5 w-5 mr-2" aria-hidden="true" />
                  Demandes Directeurs
                </Button>
                <Button
                  onClick={() => navigate("/superadmin/database")}
                  variant="outline"
                  className="h-16 rounded-2xl text-base border-2 border-secondary/20 hover:bg-secondary/10 transition-colors"
                >
                  <Database className="h-5 w-5 mr-2" aria-hidden="true" />
                  Voir Base de Données
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </SuperAdminLayout>
  );
}
