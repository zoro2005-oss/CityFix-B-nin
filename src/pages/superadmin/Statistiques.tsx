import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SuperAdminLayout } from "@/components/superadmin/SuperAdminLayout";
import { AdminLoading } from "@/components/superadmin/SuperAdminUI";
import { StatCard } from "@/components/superadmin/StatCard";
import { StaggerContainer, StaggerItem } from "@/components/animations/ScrollReveal";
import { fetchWithAuth } from "@/utils/api";
import { FileCheck, MapPin, TrendingUp, Users } from "lucide-react";
import { toast } from "sonner";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

interface AdminStats {
  totalReports?: number;
  pendingReports?: number;
  confirmedReports?: number;
  rejectedReports?: number;
  totalUsers?: number;
  municipalAdmins?: number;
  pendingRequests?: number;
  directorRequests?: number;
}

export default function SuperAdminStatistiques() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<AdminStats | null>(null);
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
      const response = await fetchWithAuth(`${API_URL}/admin/stats`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data: AdminStats = await response.json();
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

  if (loading) {
    return <AdminLoading label="Chargement des statistiques..." />;
  }

  const totalReports = stats?.totalReports ?? 0;
  const distribution = [
    {
      label: "En attente",
      value: stats?.pendingReports ?? 0,
      bar: "bg-warning",
      dot: "bg-warning/10 text-warning",
    },
    {
      label: "Confirmés",
      value: stats?.confirmedReports ?? 0,
      bar: "bg-secondary",
      dot: "bg-secondary/15 text-secondary",
    },
    {
      label: "Rejetés",
      value: stats?.rejectedReports ?? 0,
      bar: "bg-destructive",
      dot: "bg-destructive/10 text-destructive",
    },
  ];

  return (
    <SuperAdminLayout
      title="Statistiques"
      subtitle="Analysez la répartition des signalements et l'activité des acteurs du réseau municipal."
      icon={TrendingUp}
      eyebrow="Analyses municipales"
      showBackButton
      onBack={() => navigate("/superadmin/dashboard")}
    >
      <div className="cf-page-sections space-y-8">
        <section>
          <h2 className="cf-section-title font-display">Chiffres clés</h2>
          <StaggerContainer className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StaggerItem>
              <StatCard
                title="Total Signalements"
                value={totalReports}
                icon={FileCheck}
                color="blue"
              />
            </StaggerItem>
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
          </StaggerContainer>
        </section>

        <section>
          <Card className="cf-card overflow-hidden rounded-[28px] border-primary/10 bg-gradient-to-br from-card via-card to-primary/[0.04] shadow-soft">
            <CardHeader>
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <TrendingUp className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <CardTitle className="font-display">Répartition des Signalements</CardTitle>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Proportion des signalements selon leur état de traitement.
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-5">
                {distribution.map((item) => (
                  <div
                    key={item.label}
                    className="flex flex-col gap-3 rounded-2xl border border-border/50 bg-card/60 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${item.dot}`}>
                        <FileCheck className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="font-medium">{item.label}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="h-2.5 w-full min-w-10 max-w-64 overflow-hidden rounded-full bg-muted/70 sm:w-64">
                        <div
                          className={`h-2.5 rounded-full ${item.bar}`}
                          style={{ width: `${totalReports > 0 ? (item.value / totalReports) * 100 : 0}%` }}
                        />
                      </div>
                      <span className="text-gradient min-w-10 text-right text-lg font-bold">
                        {item.value.toLocaleString("fr-FR")}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </SuperAdminLayout>
  );
}
