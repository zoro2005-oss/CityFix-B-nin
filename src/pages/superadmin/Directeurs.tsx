import { useState, useEffect, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useSuperAdminAuth } from "@/hooks/useSuperAdminAuth";
import { SuperAdminHeader } from "@/components/superadmin/SuperAdminHeader";
import { Sidebar } from "@/components/layout/SuperAdminSidebar";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { UserCheck, UserX, Eye, RefreshCw, ChevronDown, FileText } from "lucide-react";
import { toast } from "sonner";

interface AgencyRequest {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  category: string;
  commune: string;
  status: string;
  created_at: string;
  avatar_url?: string;
}

type FilterType = "pending" | "validated" | "rejected";

export default function Directeurs() {
  const { token } = useSuperAdminAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [requests, setRequests] = useState<AgencyRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterType>("pending");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectMotif, setRejectMotif] = useState("");
  const [rejectTargetId, setRejectTargetId] = useState<string | null>(null);
  const [rejectLoading, setRejectLoading] = useState(false);

  const filterOptions = [
    { key: "pending", label: "En attente" },
    { key: "validated", label: "Validé" },
    { key: "rejected", label: "Rejeté" },
  ];

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/admin/director-requests`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      setRequests(Array.isArray(data) ? data : []);
    } catch {
      toast.error("Erreur de connexion au serveur");
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const filterParam = searchParams.get("filter");
    if (filterParam === "pending" || filterParam === "validated" || filterParam === "rejected") {
      setFilter(filterParam as FilterType);
    }
  }, [searchParams]);

  useEffect(() => {
    fetchRequests();
  }, [token]);

  const filteredRequests = useMemo(() => {
    switch (filter) {
      case "pending":
        return requests.filter(r => r.status === "pending");
      case "validated":
        return requests.filter(r => r.status === "approved");
      case "rejected":
        return requests.filter(r => r.status === "rejected");
      default:
        return requests.filter(r => r.status === "pending");
    }
  }, [requests, filter]);

  const handleApprove = async (id: string) => {
    try {
      await fetch(`${API_URL}/admin/director-requests/${id}/approve`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` }
      });
      // Mise à jour immédiate pour l'UX
      setRequests(prev => prev.map(r => r.id === id ? { ...r, status: "approved" } : r));
      toast.success("Agence approuvée !");
      // Recharger depuis la base de données pour synchroniser
      setTimeout(() => fetchRequests(), 500);
    } catch {
      toast.error("Erreur lors de l'approbation");
      fetchRequests();
    }
  };

  const openRejectModal = (id: string) => {
    setRejectTargetId(id);
    setRejectMotif("");
    setRejectModalOpen(true);
  };

  const confirmReject = async () => {
    if (!rejectTargetId) return;
    if (!rejectMotif.trim()) {
      toast.error("Veuillez saisir un motif de rejet");
      return;
    }
    try {
      setRejectLoading(true);
      await fetch(`${API_URL}/admin/director-requests/${rejectTargetId}/reject`, {
        method: "POST",
        headers: { 
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ motif: rejectMotif })
      });
      setRequests(prev => prev.map(r => 
        r.id === rejectTargetId ? { ...r, status: "rejected" } : r
      ));
      toast.success("Agence rejetée avec motif");
      setRejectModalOpen(false);
      setRejectMotif("");
      setRejectTargetId(null);
      setTimeout(() => fetchRequests(), 500);
    } catch {
      toast.error("Erreur lors du rejet");
    } finally {
      setRejectLoading(false);
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map(n => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-800">
            En attente
          </span>
        );
      case "approved":
        return (
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
            Approuvée
          </span>
        );
      case "rejected":
        return (
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800">
            Rejetée
          </span>
        );
      default:
        return (
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-800">
            {status}
          </span>
        );
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };


  return (
    <div className="flex h-screen bg-gradient-to-br from-background via-muted/30 to-accent/20">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
        <div className="flex-shrink-0 animate-fadeInLeft delay-100">
          <SuperAdminHeader
            title="Demandes d'Agences"
            showBackButton
            onBack={() => navigate("/superadmin/dashboard")}
            onMenuClick={() => setSidebarOpen(true)}
          />
        </div>

        <main className="flex-1 overflow-y-auto p-4 md:p-6 pt-4 bg-background">
          <div className="max-w-7xl mx-auto">

            {/* Header avec titre et filtre */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-foreground">Agences de Service</h2>
                <p className="text-muted-foreground text-sm mt-1">
                  {filteredRequests.length} résultat(s) — {filterOptions.find(f => f.key === filter)?.label}
                </p>
              </div>

              <div className="flex items-center gap-3">
                {/* Bouton refresh */}
                <button
                  onClick={fetchRequests}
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
            ) : filteredRequests.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 bg-card rounded-xl shadow-sm border border-primary/20">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                  <FileText className="w-8 h-8 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground font-medium">Aucune agence trouvée</p>
                <p className="text-muted-foreground text-sm mt-1">Essayez un autre filtre</p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl shadow-md border border-primary/20">
                <table className="w-full min-w-[900px] bg-card">
                  <thead>
                    <tr className="bg-primary text-primary-foreground text-xs uppercase tracking-wider">
                      <th className="px-4 py-4 text-left font-semibold">Photo</th>
                      <th className="px-4 py-4 text-left font-semibold">Nom complet</th>
                      <th className="px-4 py-4 text-left font-semibold">Email</th>
                      <th className="px-4 py-4 text-left font-semibold">Téléphone</th>
                      <th className="px-4 py-4 text-left font-semibold">Catégorie</th>
                      <th className="px-4 py-4 text-left font-semibold">Commune</th>
                      <th className="px-4 py-4 text-left font-semibold">Date</th>
                      <th className="px-4 py-4 text-left font-semibold">Statut</th>
                      <th className="px-4 py-4 text-left font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRequests.map((req, index) => (
                      <tr
                        key={req.id}
                        className={`border-b border-primary/10 hover:bg-primary/5 transition-colors ${
                          index % 2 === 0 ? "bg-card" : "bg-muted/30"
                        }`}
                      >
                        {/* Photo */}
                        <td className="px-4 py-3">
                          {req.avatar_url ? (
                            <img
                              src={req.avatar_url}
                              alt={req.full_name}
                              className="w-11 h-11 rounded-full object-cover border-2 border-primary/20"
                            />
                          ) : (
                            <div className="w-11 h-11 rounded-full bg-secondary/20 flex items-center justify-center border-2 border-secondary/30">
                              <span className="text-secondary-foreground font-bold text-sm">
                                {getInitials(req.full_name)}
                              </span>
                            </div>
                          )}
                        </td>

                        {/* Nom */}
                        <td className="px-4 py-3">
                          <span className="font-semibold text-foreground text-sm">
                            {req.full_name}
                          </span>
                        </td>

                        {/* Email */}
                        <td className="px-4 py-3">
                          <span className="text-muted-foreground text-sm">{req.email}</span>
                        </td>

                        {/* Téléphone */}
                        <td className="px-4 py-3">
                          <span className="text-muted-foreground text-sm">
                            {req.phone || "—"}
                          </span>
                        </td>

                        {/* Catégorie */}
                        <td className="px-4 py-3">
                          <span className="px-2 py-1 bg-primary/10 text-primary rounded-md text-xs font-medium">
                            {req.category}
                          </span>
                        </td>

                        {/* Commune */}
                        <td className="px-4 py-3">
                          <span className="text-muted-foreground text-sm">{req.commune}</span>
                        </td>

                        {/* Date */}
                        <td className="px-4 py-3">
                          <span className="text-muted-foreground text-sm">{formatDate(req.created_at)}</span>
                        </td>

                        {/* Statut */}
                        <td className="px-4 py-3">
                          {getStatusBadge(req.status)}
                        </td>

                        {/* Actions */}
                        <td className="px-4 py-3">
                          <div className="flex gap-2 justify-end">
                            {req.status === "pending" && (
                              <>
                                <button
                                  onClick={() => handleApprove(req.id)}
                                  className="flex items-center gap-1 px-3 py-1.5 bg-green-500 hover:bg-green-600 text-white text-xs font-medium rounded-lg transition-colors"
                                  title="Approuver"
                                >
                                  <UserCheck className="w-3.5 h-3.5" />
                                  Approuver
                                </button>
                                <button
                                  onClick={() => openRejectModal(req.id)}
                                  className="flex items-center gap-1 px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white text-xs font-medium rounded-lg transition-colors"
                                  title="Rejeter"
                                >
                                  <UserX className="w-3.5 h-3.5" />
                                  Rejeter
                                </button>
                              </>
                            )}
                            <button
                              onClick={() => navigate(`/superadmin/agences/${req.id}`)}
                              className="flex items-center gap-1 px-3 py-1.5 bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-medium rounded-lg transition-colors"
                              title="Voir profil"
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
                <UserX className="w-5 h-5 text-red-600" />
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
                  setRejectTargetId(null);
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
                    <UserX className="w-4 h-4" />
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
