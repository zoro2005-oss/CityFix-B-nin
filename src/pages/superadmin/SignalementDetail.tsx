import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Sidebar } from "@/components/layout/SuperAdminSidebar";
import { SuperAdminHeader } from "@/components/superadmin/SuperAdminHeader";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { useSuperAdminAuth } from "@/hooks/useSuperAdminAuth";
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
  image_url?: string;
  audio_url?: string;
  images?: string[];
}

export default function SuperAdminSignalementDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { token, signOut } = useSuperAdminAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [report, setReport] = useState<ReportDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [rejectionReason, setRejectionReason] = useState("");
  const [showRejectionModal, setShowRejectionModal] = useState(false);

  useEffect(() => {
    console.log("🔍 DETAIL PAGE - Token:", token ? "EXISTS" : "NULL", "ID:", id);
    
    if (!token) {
      console.log("❌ TOKEN MANQUANT - Navigation vers login");
      navigate("/superadmin");
      return;
    }

    if (!id) {
      console.log("❌ ID MANQUANT");
      navigate("/superadmin/signalements");
      return;
    }

    loadReport(token);
  }, [token, id]);

  const loadReport = async (authToken: string) => {
    try {
      const url = `http://localhost:3001/reports/${id}`;
      console.log("📡 LOAD REPORT URL:", url);
      
      const response = await fetch(url, {
        headers: {
          "Authorization": `Bearer ${authToken}`,
        },
      });

      console.log("📊 RESPONSE STATUS:", response.status);

      if (response.ok) {
        const data = await response.json();
        console.log("📦 REPORT DATA:", data);
        console.log("🖼️ IMAGE_URL:", data.image_url ? "EXISTS" : "NULL");
        console.log("🎤 AUDIO_URL:", data.audio_url ? "EXISTS" : "NULL");
        setReport(data);
      } else {
        toast.error("Impossible de charger le signalement");
        navigate("/superadmin/signalements");
      }
    } catch (error) {
      console.error("❌ ERREUR CHARGEMENT:", error);
      toast.error("Erreur de connexion");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async () => {
    console.log("🔥 CLICK VALIDATE - ID:", id);
    
    if (!token) {
      console.log("❌ PAS DE TOKEN");
      toast.error("Non authentifié");
      return;
    }
    
    try {
      const url = `http://localhost:3001/reports/${id}/validate`;
      console.log("📡 FETCH URL:", url);
      
      const response = await fetch(url, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
      });

      console.log("✅ RESPONSE STATUS:", response.status);

      if (response.ok) {
        toast.success("Signalement confirmé");
        console.log("🔄 RELOAD REPORT...");
        loadReport(token);
      } else {
        const errorData = await response.json();
        console.log("❌ ERROR RESPONSE:", errorData);
        toast.error("Échec de la confirmation");
      }
    } catch (error) {
      console.error("❌ ERREUR:", error);
      toast.error("Erreur lors de la confirmation");
    }
  };

  const handleReject = async () => {
    console.log("🔥 CLICK REJECT - ID:", id);
    
    if (!token) {
      console.log("❌ PAS DE TOKEN");
      toast.error("Non authentifié");
      return;
    }

    // Validation du motif
    if (!rejectionReason || rejectionReason.trim() === "") {
      toast.error("Vous devez fournir un motif de rejet");
      return;
    }
    
    try {
      const url = `http://localhost:3001/reports/${id}/reject`;
      console.log("📡 FETCH URL:", url);
      console.log("📝 REJECTION REASON:", rejectionReason);
      
      const response = await fetch(url, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ rejection_reason: rejectionReason.trim() }),
      });

      console.log("✅ RESPONSE STATUS:", response.status);

      if (response.ok) {
        toast.success("Signalement rejeté");
        console.log("🔄 RELOAD REPORT...");
        setRejectionReason("");
        setShowRejectionModal(false);
        loadReport(token);
      } else {
        const errorData = await response.json();
        console.log("❌ ERROR RESPONSE:", errorData);
        toast.error("Échec du rejet");
      }
    } catch (error) {
      console.error("❌ ERREUR:", error);
      toast.error("Erreur lors du rejet");
    }
  };

  const handleLogout = () => {
    signOut();
    toast.success("Déconnexion réussie");
  };

  const getStatusBadge = (status: string) => {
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
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-muted/30 to-accent/20">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Chargement du signalement...</p>
        </div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-accent/20 flex items-center justify-center">
        <Card className="border-border/70">
          <CardContent className="py-12 text-center text-muted-foreground">
            Signalement non trouvé
          </CardContent>
        </Card>
      </div>
    );
  }

  const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3001').replace(/\/$/, '');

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

                {/* Image du signalement */}
                {report.image_url && (
                  <div className="border-t pt-4">
                    <h3 className="font-semibold mb-3 flex items-center gap-2">
                      Image du signalement
                    </h3>
                    <div className="rounded-lg overflow-hidden border border-border/70">
                      <img
                        src={`${BASE_URL}/${(report.image_url || '').replace(/^\//, '')}`}
                        alt={report.title}
                        className="w-full h-auto max-h-96 object-contain bg-muted/30"
                      />
                    </div>
                  </div>
                )}

                {/* Audio du signalement */}
                {report.audio_url && (
                  <div className="border-t pt-4">
                    <h3 className="font-semibold mb-3 flex items-center gap-2">
                      Enregistrement audio
                    </h3>
                    <div className="bg-muted/30 rounded-lg p-4">
                      <audio controls className="w-full">
                        <source src={`${BASE_URL}/${(report.audio_url || '').replace(/^\//, '')}`} type="audio/mpeg" />
                        <source src={`${BASE_URL}/${(report.audio_url || '').replace(/^\//, '')}`} type="audio/wav" />
                        <source src={`${BASE_URL}/${(report.audio_url || '').replace(/^\//, '')}`} type="audio/mp4" />
                        Votre navigateur ne supporte pas l'élément audio.
                      </audio>
                    </div>
                  </div>
                )}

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

                {/* Google Maps Embed */}
                {(report.latitude && report.longitude) || (report.address && report.city) ? (
                  <div className="border-t pt-4">
                    <h3 className="font-semibold mb-3 flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      Localisation sur la carte
                    </h3>
                    <div className="rounded-lg overflow-hidden border border-border/70">
                      <iframe
                        width="100%"
                        height="300"
                        loading="lazy"
                        src={
                          report.latitude && report.longitude
                            ? `https://maps.google.com/maps?q=${report.latitude},${report.longitude}&z=15&output=embed`
                            : `https://maps.google.com/maps?q=${encodeURIComponent(report.address + ', ' + report.city)}&z=15&output=embed`
                        }
                        style={{ border: 0 }}
                        allowFullScreen
                      />
                    </div>
                  </div>
                ) : null}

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
                {(report.status === "reported" || report.status === "pending") && (
                  <>
                    <Button
                      onClick={handleConfirm}
                      className="w-full bg-green-600 hover:bg-green-700 gap-2"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Confirmer le signalement
                    </Button>
                    <Button
                      onClick={() => setShowRejectionModal(true)}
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
                    Ce signalement a été confirmé
                  </p>
                )}

                {report.status === "rejected" && (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    Ce signalement a été rejeté
                  </p>
                )}

                {(report.status === "in_progress" || report.status === "resolved") && (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    Ce signalement est en cours de traitement
                  </p>
                )}

                <Button
                  onClick={() => {
                    if (report.latitude && report.longitude) {
                      window.open(`https://www.google.com/maps?q=${Number(report.latitude)},${Number(report.longitude)}`, '_blank');
                    } else if (report.address && report.city) {
                      window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(report.address + ', ' + report.city)}`, '_blank');
                    }
                  }}
                  variant="outline"
                  className="w-full gap-2"
                >
                  <MapPin className="h-4 w-4" />
                  Voir sur Google Maps
                </Button>
              </CardContent>
            </Card>

            {/* Modale de rejet */}
            {showRejectionModal && (
              <Card className="shadow-lg border-red-300">
                <CardHeader className="bg-red-50">
                  <CardTitle className="text-red-700 flex items-center gap-2">
                    <XCircle className="h-5 w-5" />
                    Motif du rejet
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 pt-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      Pourquoi rejetez-vous ce signalement ?
                    </label>
                    <Textarea
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      placeholder="Ex: Image floue, description insuffisante, doublon, etc."
                      className="min-h-[120px]"
                      required
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => {
                        setShowRejectionModal(false);
                        setRejectionReason("");
                      }}
                      variant="outline"
                      className="flex-1"
                    >
                      Annuler
                    </Button>
                    <Button
                      onClick={handleReject}
                      variant="destructive"
                      className="flex-1"
                      disabled={!rejectionReason.trim()}
                    >
                      Confirmer le rejet
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
