import { useState, useEffect, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sidebar } from "@/components/layout/SuperAdminSidebar";
import { SuperAdminHeader } from "@/components/superadmin/SuperAdminHeader";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { 
  Shield, 
  CheckCircle2, 
  XCircle,
  Eye,
  Menu,
  FileText,
  ChevronDown,
  RefreshCw
} from "lucide-react";
import { toast } from "sonner";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useSuperAdminAuth } from "@/hooks/useSuperAdminAuth";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

interface Report {
  id: string;
  title: string;
  description: string;
  category: string;
  status: string;
  city: string;
  address: string;
  created_at: string;
  reporter_name?: string;
  image_url?: string;
  citizen_confirmed?: number | boolean | null;
  rejection_reason?: string | null;
}

export default function SuperAdminSignalements() {
  const navigate = useNavigate();
  const { token, signOut } = useSuperAdminAuth();
  const [searchParams] = useSearchParams();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"pending" | "validated" | "rejected" | "citizen_confirmed">("pending");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  
  // Rejection modal state
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [isRejecting, setIsRejecting] = useState(false);

  const filterOptions = [
    { key: "pending", label: "En attente" },
    { key: "validated", label: "Validés" },
    { key: "rejected", label: "Rejetés" },
    { key: "citizen_confirmed", label: "Confirmés citoyens" },
  ];

  useEffect(() => {
    if (!token) {
      navigate("/superadmin");
      return;
    }
    loadReports();
  }, [token, navigate]);

  useEffect(() => {
    const filterValue = searchParams.get("filter");
    if (filterValue === "pending" || filterValue === "validated" || filterValue === "rejected" || filterValue === "citizen_confirmed") {
      setFilter(filterValue as "pending" | "validated" | "rejected" | "citizen_confirmed");
    }
  }, [searchParams]);

  const loadReports = async () => {
    if (!token) return;
    
    try {
      const response = await fetch("http://localhost:3001/reports", {
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log("📊 REPORTS CHARGÉS:", data.length, "signalements");
        console.log("📊 Détail des statuts:", data.map((r: any) => ({ id: r.id, status: r.status, title: r.title })));
        setReports(data);
      } else {
        toast.error("Impossible de charger les signalements");
      }
    } catch (error) {
      console.error("Erreur chargement:", error);
      toast.error("Erreur de connexion");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async (reportId: string) => {
    console.log("🔥 CLICK VALIDATE - ID:", reportId);
    
    if (!token) {
      console.log("❌ PAS DE TOKEN");
      return;
    }
    
    try {
      const url = `http://localhost:3001/reports/${reportId}/validate`;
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
        console.log("🔄 RELOAD REPORTS...");
        loadReports();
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

  const handleReject = async (reportId: string, reason: string) => {
    console.log("🔥 CLICK REJECT - ID:", reportId, "Reason:", reason);
    
    if (!token) {
      console.log("❌ PAS DE TOKEN");
      return;
    }
    
    try {
      const url = `http://localhost:3001/reports/${reportId}/reject`;
      console.log("📡 FETCH URL:", url);
      
      const response = await fetch(url, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ rejection_reason: reason }),
      });

      console.log("✅ RESPONSE STATUS:", response.status);

      if (response.ok) {
        toast.success("Signalement rejeté avec motif");
        console.log("🔄 RELOAD REPORTS...");
        loadReports();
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

  const handleConfirmReject = async () => {
    console.log("🔍 handleConfirmReject called");
    console.log("🔍 selectedReportId:", selectedReportId);
    console.log("🔍 rejectionReason:", rejectionReason);
    
    if (!rejectionReason.trim()) {
      toast.error("Veuillez écrire un motif de rejet");
      return;
    }
    
    if (rejectionReason.trim().length < 5) {
      toast.error("Le motif doit contenir au moins 5 caractères");
      return;
    }
    
    if (!selectedReportId) {
      toast.error("Erreur: aucun signalement sélectionné");
      return;
    }
    
    try {
      setIsRejecting(true);
      await handleReject(selectedReportId, rejectionReason.trim());
      
      // Reset modal
      setShowRejectModal(false);
      setRejectionReason("");
      setSelectedReportId(null);
    } catch (error) {
      console.error("❌ Error in handleConfirmReject:", error);
      toast.error("Erreur lors du rejet");
    } finally {
      setIsRejecting(false);
    }
  };

  const handleLogout = () => {
    signOut();
    toast.success("Déconnexion réussie");
  };

  // Filtrage avec useMemo pour optimiser les performances
  const filteredReports = useMemo(() => {
    console.log("🔍 Filtrage - Filter actuel:", filter);
    console.log("🔍 Total reports:", reports.length);
    
    let result: Report[] = [];
    
    switch (filter) {
      case "pending":
        result = reports.filter(r => 
          r.status === "reported" || r.status === "pending"
        );
        console.log("🔍 Filtre 'pending' - Trouvé:", result.length, "signalements");
        console.log("🔍 Détail:", result.map(r => ({ id: r.id, status: r.status, title: r.title })));
        break;
      case "validated":
        result = reports.filter(r => 
          r.status === "confirmed" || 
          r.status === "validated" || 
          r.status === "resolved"
        );
        console.log("🔍 Filtre 'validated' - Trouvé:", result.length);
        break;
      case "rejected":
        result = reports.filter(r => r.status === "rejected");
        console.log("🔍 Filtre 'rejected' - Trouvé:", result.length);
        break;
      case "citizen_confirmed":
        result = reports.filter(r => 
          r.status === "resolved" && (r.citizen_confirmed === 1 || r.citizen_confirmed === true)
        );
        console.log("🔍 Filtre 'citizen_confirmed' - Trouvé:", result.length);
        break;
      default:
        result = reports.filter(r => 
          r.status === "reported" || r.status === "pending"
        );
        console.log("🔍 Filtre default - Trouvé:", result.length);
    }
    
    return result;
  }, [reports, filter]);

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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-accent/20 flex">
      {/* Sidebar */}
      <Sidebar 
        isOpen={sidebarOpen} 
        onClose={() => setSidebarOpen(false)} 
      />

      {/* Main Content */}
      <div className="flex-1 ml-0 lg:ml-64 transition-all duration-300 flex flex-col overflow-hidden">
        {/* Header SuperAdmin */}
        <div className="flex-shrink-0">
          <SuperAdminHeader
            title="Gestion des Signalements"
            icon={<Shield className="h-6 w-6 text-primary" />}
            showBackButton
            onBack={() => navigate("/superadmin/dashboard")}
            onMenuClick={() => setSidebarOpen(true)}
            onLogout={handleLogout}
          />
        </div>

        {/* Contenu principal */}
        <main className="flex-1 overflow-y-auto container mx-auto px-4 py-4 pt-0">
          {/* Header avec titre et filtre */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-foreground">Gestion des Signalements</h2>
              <p className="text-muted-foreground text-sm mt-1">
                {filteredReports.length} résultat(s) — {filterOptions.find(f => f.key === filter)?.label}
              </p>
            </div>

            <div className="flex items-center gap-3">
              {/* Bouton refresh */}
              <button
                onClick={loadReports}
                className="flex items-center gap-2 px-4 py-2 bg-background border border-primary/20 rounded-lg hover:bg-primary/10 transition-colors text-sm font-medium text-primary"
              >
                <RefreshCw className="w-4 h-4" />
                Actualiser
              </button>

              {/* Dropdown filtre */}
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium shadow-sm"
                >
                  {filterOptions.find(f => f.key === filter)?.label}
                  <ChevronDown className="w-4 h-4" />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-card rounded-xl shadow-lg border border-primary/20 z-50 overflow-hidden">
                    {filterOptions.map((option) => (
                      <button
                        key={option.key}
                        onClick={() => {
                          setFilter(option.key as "pending" | "validated" | "rejected");
                          setDropdownOpen(false);
                        }}
                        className={`w-full text-left px-4 py-3 text-sm transition-colors ${
                          filter === option.key
                            ? "bg-primary/10 text-primary font-semibold"
                            : "text-foreground hover:bg-primary/5"
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Tableau */}
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <RefreshCw className="w-8 h-8 animate-spin text-primary" />
              <span className="ml-3 text-muted-foreground font-medium">Chargement...</span>
            </div>
          ) : filteredReports.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 bg-card rounded-xl shadow-sm border border-primary/20">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                <FileText className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground font-medium">Aucun signalement trouvé</p>
              <p className="text-muted-foreground text-sm mt-1">Essayez un autre filtre</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl shadow-md border border-primary/20">
              <table className="w-full min-w-[900px] bg-card">
                <thead>
                  <tr className="bg-primary text-primary-foreground text-xs uppercase tracking-wider">
                    <th className="px-4 py-4 text-left font-semibold">Photo</th>
                    <th className="px-4 py-4 text-left font-semibold">Titre</th>
                    <th className="px-4 py-4 text-left font-semibold">Description</th>
                    <th className="px-4 py-4 text-left font-semibold">Catégorie</th>
                    <th className="px-4 py-4 text-left font-semibold">Ville</th>
                    <th className="px-4 py-4 text-left font-semibold">Quartier</th>
                    <th className="px-4 py-4 text-left font-semibold">Date</th>
                    <th className="px-4 py-4 text-left font-semibold">Auteur</th>
                    <th className="px-4 py-4 text-left font-semibold">Statut</th>
                    <th className="px-4 py-4 text-left font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredReports.map((report, index) => (
                    <tr
                      key={report.id}
                      className={`border-b border-primary/10 hover:bg-primary/5 transition-colors ${
                        index % 2 === 0 ? "bg-card" : "bg-muted/30"
                      }`}
                    >
                      {/* Photo */}
                      <td className="px-4 py-3">
                        {report.image_url ? (
                          <img 
                            src={`${(import.meta.env.VITE_API_URL || 'http://localhost:3001').replace(/\/$/, '')}/${(report.image_url || '').replace(/^\//, '')}`} 
                            alt={report.title}
                            className="w-[45px] h-[45px] rounded-lg object-cover"
                          />
                        ) : (
                          <div className="w-[45px] h-[45px] rounded-lg bg-primary/10 flex items-center justify-center">
                            <span className="text-primary font-semibold text-sm">
                              {report.title.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        )}
                      </td>

                      {/* Titre */}
                      <td className="px-4 py-3 font-medium text-foreground">{report.title}</td>

                      {/* Description */}
                      <td className="px-4 py-3 text-muted-foreground max-w-xs truncate">{report.description}</td>

                      {/* Catégorie */}
                      <td className="px-4 py-3">
                        <span className="px-2 py-1 bg-primary/10 text-primary rounded-md text-xs font-medium">
                          {report.category}
                        </span>
                      </td>

                      {/* Ville */}
                      <td className="px-4 py-3 text-muted-foreground">{report.city}</td>

                      {/* Quartier */}
                      <td className="px-4 py-3 text-muted-foreground">{report.address}</td>

                      {/* Date */}
                      <td className="px-4 py-3 text-muted-foreground text-sm">{formatDate(report.created_at)}</td>

                      {/* Auteur */}
                      <td className="px-4 py-3 text-muted-foreground">{report.reporter_name || 'Anonyme'}</td>

                      {/* Statut */}
                      <td className="px-4 py-3">
                        {report.status === 'reported' || report.status === 'pending' ? (
                          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-800">
                            En attente
                          </span>
                        ) : report.status === 'confirmed' ? (
                          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                            Validé
                          </span>
                        ) : report.status === 'resolved' && (report.citizen_confirmed === 1 || report.citizen_confirmed === true) ? (
                          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-600 text-white">
                            Résolu (confirmé)
                          </span>
                        ) : report.status === 'resolved' ? (
                          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                            Résolu
                          </span>
                        ) : report.status === 'in_progress' ? (
                          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
                            En cours
                          </span>
                        ) : report.status === 'rejected' ? (
                          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800">
                            Rejeté
                          </span>
                        ) : null}
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3">
                        <div className="flex gap-2 justify-end">
                          {(report.status === 'reported' || report.status === 'pending') && (
                            <>
                              <button
                                onClick={() => handleConfirm(report.id)}
                                className="flex items-center gap-1 px-3 py-1.5 bg-green-500 hover:bg-green-600 text-white text-xs font-medium rounded-lg transition-colors"
                                title="Valider"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Valider
                              </button>
                              <button
                                onClick={() => {
                                  setSelectedReportId(report.id);
                                  setRejectionReason("");
                                  setShowRejectModal(true);
                                }}
                                className="flex items-center gap-1 px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white text-xs font-medium rounded-lg transition-colors"
                                title="Rejeter"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                Rejeter
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => navigate(`/superadmin/signalements/${report.id}`)}
                            className="flex items-center gap-1 px-3 py-1.5 bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-medium rounded-lg transition-colors"
                            title="Voir détail"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Voir
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>
      
      {/* Rejection Modal */}
      <Dialog open={showRejectModal} onOpenChange={setShowRejectModal}>
        <DialogContent className="sm:max-w-[500px]" aria-describedby="reject-modal-description">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <XCircle className="h-5 w-5" />
              Rejeter le signalement
            </DialogTitle>
            <DialogDescription id="reject-modal-description">
              Veuillez indiquer le motif du rejet. Cette information sera visible par le citoyen.
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            <Textarea
              placeholder="Expliquez pourquoi ce signalement est rejeté... (minimum 5 caractères)"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="min-h-[120px] resize-none"
              disabled={isRejecting}
            />
            <div className="mt-2 flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                {rejectionReason.length} caractère{rejectionReason.length !== 1 ? 's' : ''}
              </span>
              {rejectionReason.length > 0 && rejectionReason.length < 5 && (
                <span className="text-amber-600">
                  Minimum 5 caractères requis
                </span>
              )}
            </div>
          </div>
          
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowRejectModal(false);
                setRejectionReason("");
                setSelectedReportId(null);
              }}
              disabled={isRejecting}
            >
              Annuler
            </Button>
            <Button
              onClick={handleConfirmReject}
              disabled={!rejectionReason.trim() || rejectionReason.trim().length < 5 || isRejecting}
              className="bg-red-600 hover:bg-red-700"
            >
              {isRejecting ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  Rejet en cours...
                </>
              ) : (
                <>
                  <XCircle className="mr-2 h-4 w-4" />
                  Confirmer le rejet
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
