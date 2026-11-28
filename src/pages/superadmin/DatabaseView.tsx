import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sidebar } from "@/components/layout/SuperAdminSidebar";
import { SuperAdminHeader } from "@/components/superadmin/SuperAdminHeader";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { 
  Shield, 
  Database,
  FileText,
  Users,
  Menu,
  RefreshCw,
  CheckCircle,
  XCircle,
  Clock
} from "lucide-react";
import { toast } from "sonner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useSuperAdminAuth } from "@/hooks/useSuperAdminAuth";

interface Report {
  id: string;
  title: string;
  category: string;
  status: string;
  city: string;
  created_at: string;
  reporter_name?: string;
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

export default function SuperAdminDatabaseView() {
  const navigate = useNavigate();
  const { signOut } = useSuperAdminAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [reports, setReports] = useState<Report[]>([]);
  const [directorRequests, setDirectorRequests] = useState<DirectorRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"reports" | "requests">("reports");

  useEffect(() => {
    const token = localStorage.getItem("authToken");
    const role = localStorage.getItem("userRole");
    
    if (!token || role !== "super_admin") {
      navigate("/superadmin");
      return;
    }

    loadData(token);
  }, [navigate]);

  const loadData = async (token: string) => {
    try {
      setLoading(true);
      console.log("🔄 Chargement des données depuis la base...");
      
      // Charger les signalements
      const reportsResponse = await fetch("http://localhost:3001/reports", {
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      });

      if (reportsResponse.ok) {
        const reportsData = await reportsResponse.json();
        setReports(reportsData);
        console.log(`✅ ${reportsData.length} signalements chargés`);
      } else {
        console.error("❌ Erreur chargement signalements");
        toast.error("Impossible de charger les signalements");
      }

      // Charger les demandes directeurs
      const requestsResponse = await fetch("http://localhost:3001/admin/director-requests", {
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (requestsResponse.ok) {
        const requestsData = await requestsResponse.json();
        setDirectorRequests(requestsData);
        console.log(`✅ ${requestsData.length} demandes chargées`);
      } else {
        console.error("❌ Erreur chargement demandes");
        toast.error("Impossible de charger les demandes");
      }

    } catch (error) {
      console.error("❌ Erreur:", error);
      toast.error("Erreur de connexion au serveur");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    signOut();
    toast.success("Déconnexion réussie");
  };

  const getStatusBadge = (status: string, type: "report" | "request") => {
    if (type === "report") {
      switch (status) {
        case "reported":
          return <Badge variant="outline" className="rounded-full border-warning/25 bg-warning/10 text-warning">En attente</Badge>;
        case "confirmed":
          return <Badge variant="outline" className="rounded-full border-success/25 bg-success/10 text-success">Confirmé</Badge>;
        case "rejected":
          return <Badge variant="outline" className="rounded-full border-destructive/25 bg-destructive/10 text-destructive">Rejeté</Badge>;
        case "in_progress":
          return <Badge variant="outline" className="rounded-full border-info/25 bg-info/10 text-info">En cours</Badge>;
        case "resolved":
          return <Badge variant="outline" className="rounded-full border-success/25 bg-success/10 text-success">Résolu</Badge>;
        default:
          return <Badge variant="outline">{status}</Badge>;
      }
    } else {
      switch (status) {
        case "pending":
          return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">⏳ En attente</Badge>;
        case "approved":
          return <Badge variant="outline" className="rounded-full border-success/25 bg-success/10 text-success">Approuvé</Badge>;
        case "rejected":
          return <Badge variant="outline" className="rounded-full border-destructive/25 bg-destructive/10 text-destructive">Rejeté</Badge>;
        default:
          return <Badge variant="outline">{status}</Badge>;
      }
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-accent/20 flex">
      {/* Sidebar */}
      <Sidebar 
        isOpen={sidebarOpen} 
        onClose={() => setSidebarOpen(false)} 
      />

      {/* Main Content */}
      <div className="flex-1 ml-0 lg:ml-64 transition-all duration-300">
        {/* Header */}
        <SuperAdminHeader
          title="Base de données — tous les signalements et demandes"
          icon={<Database className="h-6 w-6 text-primary" />}
          showBackButton
          onBack={() => navigate("/superadmin/dashboard")}
          onMenuClick={() => setSidebarOpen(true)}
          onLogout={handleLogout}
        />

        {/* Contenu principal */}
        <main className="container mx-auto px-4 py-8">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <Card className="cf-card">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Signalements</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{reports.length}</div>
                <p className="text-xs text-muted-foreground mt-2">
                  Dans la base de données
                </p>
              </CardContent>
            </Card>

            <Card className="cf-card">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Demandes</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{directorRequests.length}</div>
                <p className="text-xs text-muted-foreground mt-2">
                  Agences de service
                </p>
              </CardContent>
            </Card>

            <Card className="cf-card">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">En Attente</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {reports.filter(r => r.status === "reported" || r.status === "pending").length + 
                   directorRequests.filter(r => r.status === "pending").length}
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  En attente de traitement
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-6">
            <Button
              variant={activeTab === "reports" ? "default" : "outline"}
              onClick={() => setActiveTab("reports")}
              className="flex-1"
            >
              <FileText className="h-4 w-4 mr-2" />
              Signalements ({reports.length})
            </Button>
            <Button
              variant={activeTab === "requests" ? "default" : "outline"}
              onClick={() => setActiveTab("requests")}
              className="flex-1"
            >
              <Users className="h-4 w-4 mr-2" />
              Demandes ({directorRequests.length})
            </Button>
            <Button
              variant="outline"
              onClick={() => loadData(localStorage.getItem("authToken")!)}
              disabled={loading}
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
          </div>

          {/* Content based on active tab */}
          {activeTab === "reports" && (
            <Card className="cf-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Tous les Signalements dans la Base de Données
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-center py-8">Chargement...</div>
                ) : reports.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    Aucun signalement dans la base de données
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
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
                          <TableRow key={report.id}>
                            <TableCell className="font-mono text-xs">
                              {report.id.substring(0, 8)}...
                            </TableCell>
                            <TableCell className="font-medium">{report.title}</TableCell>
                            <TableCell>{getCategoryLabel(report.category)}</TableCell>
                            <TableCell>{report.city}</TableCell>
                            <TableCell>{getStatusBadge(report.status, "report")}</TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {formatDate(report.created_at)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {activeTab === "requests" && (
            <Card className="cf-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Toutes les Demandes d'Agences dans la Base de Données
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-center py-8">Chargement...</div>
                ) : directorRequests.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    Aucune demande dans la base de données
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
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
                          <TableRow key={request.id}>
                            <TableCell className="font-medium">
                              {request.full_name || "N/A"}
                            </TableCell>
                            <TableCell>{request.email || "N/A"}</TableCell>
                            <TableCell>{getCategoryLabel(request.category)}</TableCell>
                            <TableCell>{request.commune}</TableCell>
                            <TableCell>{getStatusBadge(request.status, "request")}</TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {formatDate(request.created_at)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </main>
      </div>
    </div>
  );
}
