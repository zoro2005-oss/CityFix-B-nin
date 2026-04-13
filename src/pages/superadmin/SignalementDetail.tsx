import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sidebar } from "@/components/layout/SuperAdminSidebar";
import { 
  ArrowLeft,
  Menu,
  MapPin,
  Calendar,
  User,
  FileText,
  CheckCircle2,
  XCircle
} from "lucide-react";
import { toast } from "sonner";

interface ReportDetail {
  id: string;
  title: string;
  description: string;
  category: string;
  status: string;
  city: string;
  address: string;
  latitude?: number;
  longitude?: number;
  created_at: string;
  updated_at?: string;
  reporter_name?: string;
  reporter_email?: string;
  images?: string[];
}

export default function SuperAdminSignalementDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [report, setReport] = useState<ReportDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("authToken");
    const role = localStorage.getItem("userRole");
    
    if (!token || role !== "super_admin") {
      navigate("/superadmin");
      return;
    }

    loadReport(token!);
  }, [navigate, id]);

  const loadReport = async (token: string) => {
    try {
      const response = await fetch(`http://localhost:3001/reports/${id}`, {
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setReport(data);
      } else {
        toast.error("Impossible de charger le signalement");
        navigate("/superadmin/signalements");
      }
    } catch (error) {
      console.error("Erreur chargement:", error);
      toast.error("Erreur de connexion");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async () => {
    const token = localStorage.getItem("authToken");
    
    try {
      const response = await fetch(`http://localhost:3001/admin/reports/${id}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ status: "confirmed" }),
      });

      if (response.ok) {
        toast.success("✅ Signalement confirmé !");
        loadReport(token!);
      } else {
        toast.error("Échec de la confirmation");
      }
    } catch (error) {
      toast.error("Erreur lors de la confirmation");
    }
  };

  const handleReject = async () => {
    const token = localStorage.getItem("authToken");
    
    try {
      const response = await fetch(`http://localhost:3001/admin/reports/${id}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ status: "rejected" }),
      });

      if (response.ok) {
        toast.success("❌ Signalement rejeté");
        loadReport(token!);
      } else {
        toast.error("Échec du rejet");
      }
    } catch (error) {
      toast.error("Erreur lors du rejet");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("userRole");
    localStorage.removeItem("userId");
    toast.success("Déconnexion réussie");
    navigate("/superadmin");
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "reported":
        return <Badge variant="secondary">📋 En attente</Badge>;
      case "confirmed":
        return <Badge className="bg-green-500">✅ Confirmé</Badge>;
      case "rejected":
        return <Badge variant="destructive">❌ Rejeté</Badge>;
      case "in_progress":
        return <Badge className="bg-blue-500">🔧 En cours</Badge>;
      case "resolved":
        return <Badge className="bg-emerald-500">✅ Résolu</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-muted-foreground">Chargement du signalement...</p>
        </div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            Signalement non trouvé
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <Sidebar 
        isOpen={sidebarOpen} 
        onClose={() => setSidebarOpen(false)} 
      />

      {/* Main Content */}
      <div className="flex-1 ml-0 lg:ml-64 transition-all duration-300">
        {/* Header */}
        <header className="bg-white shadow-md border-b border-blue-100 sticky top-0 z-40">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Button
                  onClick={() => setSidebarOpen(true)}
                  variant="ghost"
                  size="sm"
                  className="lg:hidden"
                >
                  <Menu className="h-5 w-5" />
                </Button>
                <Button
                  onClick={() => navigate("/superadmin/signalements")}
                  variant="outline"
                  size="sm"
                  className="gap-2"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Retour
                </Button>
                <div className="flex items-center gap-2">
                  <FileText className="h-6 w-6 text-blue-600" />
                  <h1 className="text-2xl font-bold">Détail du Signalement</h1>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Contenu principal */}
        <main className="container mx-auto px-4 py-8">
          <div className="grid gap-6 md:grid-cols-3">
            {/* Informations principales */}
            <Card className="md:col-span-2 shadow-lg">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-2xl mb-2">{report.title}</CardTitle>
                    <div className="flex items-center gap-2 flex-wrap">
                      {getStatusBadge(report.status)}
                      <Badge variant="outline" className="capitalize">
                        {report.category}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    Description
                  </h3>
                  <p className="text-muted-foreground whitespace-pre-wrap">
                    {report.description}
                  </p>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="flex items-start gap-2">
                    <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="font-medium">Localisation</p>
                      <p className="text-sm text-muted-foreground">
                        {report.address}<br />
                        {report.city}
                      </p>
                    </div>
                  </div>

                  {report.latitude && report.longitude && (
                    <div className="flex items-start gap-2">
                      <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="font-medium">Coordonnées GPS</p>
                        <p className="text-sm text-muted-foreground">
                          Lat: {Number(report.latitude).toFixed(6)}<br />
                          Lng: {Number(report.longitude).toFixed(6)}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>Créé le {new Date(report.created_at).toLocaleDateString('fr-FR', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}</span>
                </div>

                {report.updated_at && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    <span>Mis à jour le {new Date(report.updated_at).toLocaleDateString('fr-FR', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}</span>
                  </div>
                )}

                {(report.reporter_name || report.reporter_email) && (
                  <div className="border-t pt-4">
                    <h3 className="font-semibold mb-3 flex items-center gap-2">
                      <User className="h-4 w-4" />
                      Informes du signalant
                    </h3>
                    <div className="space-y-2 text-sm">
                      {report.reporter_name && (
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          <span>{report.reporter_name}</span>
                        </div>
                      )}
                      {report.reporter_email && (
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          <span>{report.reporter_email}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Actions */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle>Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {report.status === "reported" && (
                  <>
                    <Button
                      onClick={handleConfirm}
                      className="w-full bg-green-600 hover:bg-green-700 gap-2"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Confirmer le signalement
                    </Button>
                    <Button
                      onClick={handleReject}
                      variant="destructive"
                      className="w-full gap-2"
                    >
                      <XCircle className="h-4 w-4" />
                      Rejeter le signalement
                    </Button>
                  </>
                )}

                {report.status === "confirmed" && (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    ✅ Ce signalement a été confirmé
                  </p>
                )}

                {report.status === "rejected" && (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    ❌ Ce signalement a été rejeté
                  </p>
                )}

                {(report.status === "in_progress" || report.status === "resolved") && (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    🔧 Ce signalement est en cours de traitement
                  </p>
                )}

                <Button
                  onClick={() => window.open(`https://www.google.com/maps?q=${Number(report.latitude)},${Number(report.longitude)}`, '_blank')}
                  variant="outline"
                  className="w-full gap-2"
                  disabled={!report.latitude || !report.longitude}
                >
                  <MapPin className="h-4 w-4" />
                  Voir sur Google Maps
                </Button>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
