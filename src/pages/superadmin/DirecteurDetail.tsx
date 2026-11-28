import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSuperAdminAuth } from "@/hooks/useSuperAdminAuth";
import { SuperAdminHeader } from "@/components/superadmin/SuperAdminHeader";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sidebar } from "@/components/layout/SuperAdminSidebar";
import { 
  ArrowLeft,
  Menu,
  User,
  Mail,
  Calendar,
  CheckCircle2,
  XCircle,
  MapPin,
  RefreshCw
} from "lucide-react";
import { toast } from "sonner";

interface DirectorDetail {
  id: string;
  user_id: string;
  category: string;
  department: string;
  commune: string;
  status: string;
  created_at: string;
  full_name?: string;
  email?: string;
  phone?: string;
}

export default function SuperAdminDirecteurDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { token, signOut } = useSuperAdminAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [director, setDirector] = useState<DirectorDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectMotif, setRejectMotif] = useState("");
  const [rejectLoading, setRejectLoading] = useState(false);

  useEffect(() => {
    if (!token) {
      navigate("/superadmin");
      return;
    }

    loadDirector(token);
  }, [token, navigate, id]);

  const loadDirector = async (token: string) => {
    try {
      const response = await fetch(`http://localhost:3001/admin/director-requests/${id}`, {
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setDirector(data);
      } else {
        toast.error("Impossible de charger les détails");
        navigate("/superadmin/directeurs");
      }
    } catch (error) {
      console.error("Erreur chargement:", error);
      toast.error("Erreur de connexion");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!token) return;
    
    try {
      const response = await fetch(`http://localhost:3001/admin/director-requests/${id}/approve`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      });

      if (response.ok) {
        toast.success("Demande approuvée");
        loadDirector(token);
      } else {
        toast.error("Échec de l'approbation");
      }
    } catch (error) {
      toast.error("Erreur lors de l'approbation");
    }
  };

  const openRejectModal = () => {
    setRejectMotif("");
    setRejectModalOpen(true);
  };

  const confirmReject = async () => {
    if (!token || !rejectMotif.trim()) {
      toast.error("Veuillez saisir un motif");
      return;
    }
    try {
      setRejectLoading(true);
      const response = await fetch(
        `http://localhost:3001/admin/director-requests/${id}/reject`, 
        {
          method: "POST",
          headers: { 
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ motif: rejectMotif })
        }
      );
      if (response.ok) {
        toast.success("Demande rejetée avec motif");
        setRejectModalOpen(false);
        loadDirector(token);
      } else {
        toast.error("Échec du rejet");
      }
    } catch {
      toast.error("Erreur lors du rejet");
    } finally {
      setRejectLoading(false);
    }
  };

  const handleLogout = () => {
    signOut();
    toast.success("Déconnexion réussie");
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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-muted-foreground">Chargement des détails...</p>
        </div>
      </div>
    );
  }

  if (!director) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            Demande non trouvée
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
                  onClick={() => navigate("/superadmin/directeurs")}
                  variant="outline"
                  size="sm"
                  className="gap-2"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Retour
                </Button>
                <div className="flex items-center gap-2">
                  <User className="h-6 w-6 text-blue-600" />
                  <h1 className="text-2xl font-bold">Détail Directeur</h1>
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
                    <CardTitle className="text-2xl mb-2">{director.full_name || "Demandeur"}</CardTitle>
                    <div className="flex items-center gap-2 flex-wrap mt-2">
                      <Badge variant="outline">{getCategoryLabel(director.category)}</Badge>
                      <Badge variant="secondary">{director.department}</Badge>
                      <Badge variant="secondary">{director.commune}</Badge>
                    </div>
                  </div>
                  <Badge 
                    variant={director.status === "approved" ? "default" : director.status === "rejected" ? "destructive" : "secondary"}
                    className="text-sm"
                  >
                    {director.status === "pending" && "En attente"}
                    {director.status === "approved" && "Approuvé"}
                    {director.status === "rejected" && "Rejeté"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="flex items-start gap-2">
                    <User className="h-5 w-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="font-medium">Nom complet</p>
                      <p className="text-sm text-muted-foreground">{director.full_name || "Non renseigné"}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <Mail className="h-5 w-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="font-medium">Email</p>
                      <p className="text-sm text-muted-foreground">{director.email || "Non renseigné"}</p>
                    </div>
                  </div>

                  {director.phone && (
                    <div className="flex items-start gap-2">
                      <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="font-medium">Téléphone</p>
                        <p className="text-sm text-muted-foreground">{director.phone}</p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-start gap-2">
                    <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="font-medium">Date de demande</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(director.created_at).toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric'
                        })}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <h3 className="font-semibold mb-3">Détails de la demande</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Catégorie :</span>
                      <span className="font-medium">{getCategoryLabel(director.category)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Département :</span>
                      <span className="font-medium">{director.department}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Commune :</span>
                      <span className="font-medium">{director.commune}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Statut :</span>
                      <Badge 
                        variant={director.status === "approved" ? "default" : director.status === "rejected" ? "destructive" : "secondary"}
                      >
                        {director.status === "pending" && "En attente"}
                        {director.status === "approved" && "Approuvé"}
                        {director.status === "rejected" && "Rejeté"}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle>Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {director.status === "pending" && (
                  <>
                    <Button
                      onClick={handleApprove}
                      className="w-full bg-green-600 hover:bg-green-700 gap-2"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Approuver la demande
                    </Button>
                    <Button
                      onClick={openRejectModal}
                      variant="destructive"
                      className="w-full gap-2"
                    >
                      <XCircle className="h-4 w-4" />
                      Rejeter la demande
                    </Button>
                  </>
                )}

                {director.status === "approved" && (
                  <div className="text-center py-4">
                    <CheckCircle2 className="h-12 w-12 text-green-600 mx-auto mb-2" />
                    <p className="font-semibold text-green-600">Demande approuvée</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Cet utilisateur est maintenant directeur
                    </p>
                  </div>
                )}

                {director.status === "rejected" && (
                  <div className="text-center py-4">
                    <XCircle className="h-12 w-12 text-red-600 mx-auto mb-2" />
                    <p className="font-semibold text-red-600">Demande rejetée</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Cette demande a été refusée
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>

      {/* Modal de rejet */}
      {rejectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md mx-4">
            
            {/* Icône + Titre */}
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                <XCircle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-gray-900">Rejeter la demande</h3>
                <p className="text-sm text-muted-foreground">Cette action est irréversible</p>
              </div>
            </div>

            {/* Champ motif */}
            <div className="mb-5">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Motif du rejet <span className="text-red-500">*</span>
              </label>
              <textarea
                className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm 
                  focus:outline-none focus:ring-2 focus:ring-red-400 focus:border-transparent
                  resize-none min-h-[100px] placeholder:text-gray-400"
                placeholder="Ex: Documents insuffisants, zone déjà couverte, informations incorrectes..."
                value={rejectMotif}
                onChange={(e) => setRejectMotif(e.target.value)}
                maxLength={500}
                autoFocus
              />
              <p className="text-xs text-muted-foreground mt-1 text-right">
                {rejectMotif.length}/500 caractères
              </p>
            </div>

            {/* Boutons */}
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setRejectModalOpen(false);
                  setRejectMotif("");
                }}
                className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl text-sm 
                  font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                disabled={rejectLoading}
              >
                Annuler
              </button>
              <button
                onClick={confirmReject}
                disabled={rejectLoading || !rejectMotif.trim()}
                className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-700 disabled:opacity-50
                  disabled:cursor-not-allowed text-white rounded-xl text-sm font-medium 
                  transition-colors flex items-center justify-center gap-2"
              >
                {rejectLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Rejet en cours...
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4" />
                    Confirmer le rejet
                  </>
                )}
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
