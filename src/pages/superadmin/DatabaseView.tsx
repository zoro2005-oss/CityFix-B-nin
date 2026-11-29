import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Clock, Database, FileText, RefreshCw, Users } from "lucide-react";
import { toast } from "sonner";
import { SuperAdminLayout } from "@/components/superadmin/SuperAdminLayout";
import { StatCard } from "@/components/superadmin/StatCard";
import { AdminEmptyState, AdminLoading, AdminStatusBadge } from "@/components/superadmin/SuperAdminUI";
import { StaggerContainer, StaggerItem } from "@/components/animations/ScrollReveal";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface Report {
  id: string;
  title: string;
  category: string;
  status: string;
  city: string;
  created_at: string;
}

interface DirectorRequest {
  id: string;
  full_name?: string;
  email?: string;
  category: string;
  commune: string;
  status: string;
  created_at: string;
}

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

const getCategoryLabel = (category: string) => {
  const labels: Record<string, string> = {
    road: "Routes",
    lighting: "Éclairage",
    flood: "Inondations",
    waste: "Déchets",
    traffic: "Signalisation",
    water: "Eau",
    electricity: "Électricité",
    infrastructure: "Infrastructure",
  };
  return labels[category] || category;
};

const formatDate = (dateString: string) =>
  new Date(dateString).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

export default function SuperAdminDatabaseView() {
  const navigate = useNavigate();
  const [reports, setReports] = useState<Report[]>([]);
  const [directorRequests, setDirectorRequests] = useState<DirectorRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"reports" | "requests">("reports");

  const loadData = async (token: string) => {
    try {
      setLoading(true);
      const [reportsResponse, requestsResponse] = await Promise.all([
        fetch(`${API_URL}/reports`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_URL}/admin/director-requests`, {
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        }),
      ]);

      if (reportsResponse.ok) {
        setReports(await reportsResponse.json());
      } else {
        toast.error("Impossible de charger les signalements");
      }

      if (requestsResponse.ok) {
        setDirectorRequests(await requestsResponse.json());
      } else {
        toast.error("Impossible de charger les demandes");
      }
    } catch (error) {
      console.error("Erreur:", error);
      toast.error("Erreur de connexion au serveur");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    const role = localStorage.getItem("admin_role");

    if (!token || role !== "super_admin") {
      navigate("/superadmin");
      return;
    }

    loadData(token);
  }, [navigate]);

  const pendingCount =
    reports.filter((r) => r.status === "reported" || r.status === "pending").length +
    directorRequests.filter((r) => r.status === "pending").length;

  const refresh = () => {
    const token = localStorage.getItem("admin_token");
    if (token) loadData(token);
  };

  return (
    <SuperAdminLayout
      title="Base de données"
      subtitle="Tous les signalements et demandes enregistrés."
      icon={Database}
      eyebrow="Supervision"
      showBackButton
      onBack={() => navigate("/superadmin/dashboard")}
      actions={
        <Button variant="outline" onClick={refresh} disabled={loading} className="gap-2 rounded-full">
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
          Actualiser
        </Button>
      }
    >
      <div className="space-y-6">
        <section>
          <StaggerContainer className="grid gap-4 md:grid-cols-3">
            <StaggerItem>
              <StatCard title="Total signalements" value={reports.length} icon={FileText} color="blue" />
            </StaggerItem>
            <StaggerItem>
              <StatCard title="Total demandes" value={directorRequests.length} icon={Users} color="indigo" />
            </StaggerItem>
            <StaggerItem>
              <StatCard title="En attente" value={pendingCount} icon={Clock} color="orange" />
            </StaggerItem>
          </StaggerContainer>
        </section>

        <section className="flex flex-wrap gap-2">
          <Button variant={activeTab === "reports" ? "default" : "outline"} onClick={() => setActiveTab("reports")} className="gap-2 rounded-full">
            <FileText className="h-4 w-4" aria-hidden="true" />
            Signalements ({reports.length})
          </Button>
          <Button variant={activeTab === "requests" ? "default" : "outline"} onClick={() => setActiveTab("requests")} className="gap-2 rounded-full">
            <Users className="h-4 w-4" aria-hidden="true" />
            Demandes ({directorRequests.length})
          </Button>
        </section>

        {activeTab === "reports" ? (
          <section className="cf-card p-6">
            <div className="mb-4">
              <h2 className="cf-section-title flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" aria-hidden="true" />
                Signalements
              </h2>
              <p className="text-sm text-muted-foreground">Tous les signalements présents dans la base.</p>
            </div>
            {loading ? (
              <AdminLoading label="Chargement des signalements..." />
            ) : reports.length === 0 ? (
              <AdminEmptyState icon={FileText} title="Aucun signalement" description="Aucun signalement dans la base de données." />
            ) : (
              <div className="overflow-x-auto rounded-xl border border-border/60">
                <Table className="min-w-[760px]">
                  <TableHeader>
                    <TableRow className="bg-muted/50 hover:bg-muted/50">
                      <TableHead>ID</TableHead>
                      <TableHead>Titre</TableHead>
                      <TableHead>Catégorie</TableHead>
                      <TableHead>Ville</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {reports.map((report) => (
                      <TableRow key={report.id} className="hover:bg-muted/30">
                        <TableCell className="font-mono text-xs text-muted-foreground">{report.id.substring(0, 8)}...</TableCell>
                        <TableCell className="font-medium">{report.title}</TableCell>
                        <TableCell>{getCategoryLabel(report.category)}</TableCell>
                        <TableCell>{report.city}</TableCell>
                        <TableCell><AdminStatusBadge status={report.status} /></TableCell>
                        <TableCell className="text-sm text-muted-foreground">{formatDate(report.created_at)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </section>
        ) : (
          <section className="cf-card p-6">
            <div className="mb-4">
              <h2 className="cf-section-title flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" aria-hidden="true" />
                Demandes d'agences
              </h2>
              <p className="text-sm text-muted-foreground">Toutes les demandes d'agences dans la base.</p>
            </div>
            {loading ? (
              <AdminLoading label="Chargement des demandes..." />
            ) : directorRequests.length === 0 ? (
              <AdminEmptyState icon={Users} title="Aucune demande" description="Aucune demande dans la base de données." />
            ) : (
              <div className="overflow-x-auto rounded-xl border border-border/60">
                <Table className="min-w-[760px]">
                  <TableHeader>
                    <TableRow className="bg-muted/50 hover:bg-muted/50">
                      <TableHead>Nom</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Catégorie</TableHead>
                      <TableHead>Commune</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {directorRequests.map((request) => (
                      <TableRow key={request.id} className="hover:bg-muted/30">
                        <TableCell className="font-medium">{request.full_name || "N/A"}</TableCell>
                        <TableCell>{request.email || "N/A"}</TableCell>
                        <TableCell>{getCategoryLabel(request.category)}</TableCell>
                        <TableCell>{request.commune}</TableCell>
                        <TableCell><AdminStatusBadge status={request.status} /></TableCell>
                        <TableCell className="text-sm text-muted-foreground">{formatDate(request.created_at)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </section>
        )}
      </div>
    </SuperAdminLayout>
  );
}
