import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useSuperAdminAuth } from "@/hooks/useSuperAdminAuth";
import { SuperAdminLayout } from "@/components/superadmin/SuperAdminLayout";
import { AdminEmptyState, AdminLoading, AdminStatusBadge } from "@/components/superadmin/SuperAdminUI";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Building2, Eye, FileText, RefreshCw, UserCheck, UserX } from "lucide-react";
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

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

export default function Directeurs() {
  const { token: contextToken } = useSuperAdminAuth();
  const token = contextToken || localStorage.getItem("admin_token");
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [requests, setRequests] = useState<AgencyRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterType>("pending");
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectMotif, setRejectMotif] = useState("");
  const [rejectTargetId, setRejectTargetId] = useState<string | null>(null);
  const [rejectLoading, setRejectLoading] = useState(false);

  const filterOptions: { key: FilterType; label: string }[] = [
    { key: "pending", label: "En attente" },
    { key: "validated", label: "Validé" },
    { key: "rejected", label: "Rejeté" },
  ];

  const fetchRequests = useCallback(async () => {
    if (!token) return;

    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/admin/director-requests`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        toast.error("Impossible de charger les demandes");
        setRequests([]);
        return;
      }
      const data = await res.json();
      setRequests(Array.isArray(data) ? data : []);
    } catch {
      toast.error("Erreur de connexion au serveur");
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!token || localStorage.getItem("admin_role") !== "super_admin") {
      navigate("/superadmin");
    }
  }, [token, navigate]);

  useEffect(() => {
    const filterParam = searchParams.get("filter");
    if (filterParam === "pending" || filterParam === "validated" || filterParam === "rejected") {
      setFilter(filterParam);
    }
  }, [searchParams]);

  useEffect(() => {
    void fetchRequests();
  }, [fetchRequests]);

  const filteredRequests = useMemo(() => {
    switch (filter) {
      case "pending":
        return requests.filter((request) => request.status === "pending");
      case "validated":
        return requests.filter((request) => request.status === "approved");
      case "rejected":
        return requests.filter((request) => request.status === "rejected");
      default:
        return requests.filter((request) => request.status === "pending");
    }
  }, [requests, filter]);

  const handleApprove = async (id: string) => {
    try {
      const res = await fetch(`${API_URL}/admin/director-requests/${id}/approve`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        toast.error("Échec de l'approbation");
        fetchRequests();
        return;
      }
      setRequests((prev) =>
        prev.map((request) => (request.id === id ? { ...request, status: "approved" } : request)),
      );
      toast.success("Agence approuvée !");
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

  const closeRejectModal = () => {
    setRejectModalOpen(false);
    setRejectMotif("");
    setRejectTargetId(null);
  };

  const confirmReject = async () => {
    if (!rejectTargetId) return;
    if (!rejectMotif.trim()) {
      toast.error("Veuillez saisir un motif de rejet");
      return;
    }
    if (rejectMotif.trim().length < 5) {
      toast.error("Le motif doit contenir au moins 5 caractères");
      return;
    }

    try {
      setRejectLoading(true);
      const res = await fetch(`${API_URL}/admin/director-requests/${rejectTargetId}/reject`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ motif: rejectMotif.trim() }),
      });
      if (!res.ok) {
        toast.error("Échec du rejet");
        return;
      }
      setRequests((prev) =>
        prev.map((request) =>
          request.id === rejectTargetId ? { ...request, status: "rejected" } : request,
        ),
      );
      toast.success("Agence rejetée avec motif");
      closeRejectModal();
      setTimeout(() => fetchRequests(), 500);
    } catch {
      toast.error("Erreur lors du rejet");
    } finally {
      setRejectLoading(false);
    }
  };

  const getInitials = (name: string) =>
    name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  return (
    <SuperAdminLayout
      title="Demandes d'agences"
      subtitle="Examinez les demandes d'agences de service et décidez de leur approbation."
      icon={Building2}
      eyebrow="Gestion des agences"
      actions={
        <Button variant="outline" size="sm" className="gap-2 rounded-full" onClick={fetchRequests}>
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Actualiser
        </Button>
      }
      showBackButton
      onBack={() => navigate("/superadmin/dashboard")}
    >
      <div className="cf-card mb-6 flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="cf-section-title text-lg">File des demandes</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {filteredRequests.length} résultat(s) —{" "}
            {filterOptions.find((option) => option.key === filter)?.label}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {filterOptions.map((option) => (
            <button
              key={option.key}
              type="button"
              onClick={() => setFilter(option.key)}
              className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                filter === option.key
                  ? "border-primary bg-primary text-primary-foreground shadow-soft"
                  : "border-border/70 bg-background text-muted-foreground hover:border-primary/40 hover:text-primary"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <AdminLoading label="Chargement des demandes..." />
      ) : filteredRequests.length === 0 ? (
        <AdminEmptyState
          title="Aucune agence trouvée"
          description="Essayez un autre filtre pour afficher les demandes."
          icon={FileText}
        />
      ) : (
        <div className="cf-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left">
              <thead>
                <tr className="border-b border-border/70 bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="px-4 py-4 font-semibold">Photo</th>
                  <th className="px-4 py-4 font-semibold">Nom complet</th>
                  <th className="px-4 py-4 font-semibold">Email</th>
                  <th className="px-4 py-4 font-semibold">Téléphone</th>
                  <th className="px-4 py-4 font-semibold">Catégorie</th>
                  <th className="px-4 py-4 font-semibold">Commune</th>
                  <th className="px-4 py-4 font-semibold">Date</th>
                  <th className="px-4 py-4 font-semibold">Statut</th>
                  <th className="px-4 py-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRequests.map((request) => (
                  <tr
                    key={request.id}
                    className="border-b border-border/60 transition-colors last:border-0 hover:bg-primary/5"
                  >
                    <td className="px-4 py-3">
                      {request.avatar_url ? (
                        <img
                          src={request.avatar_url}
                          alt={request.full_name}
                          className="h-11 w-11 rounded-full border-2 border-primary/20 object-cover"
                        />
                      ) : (
                        <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-secondary/30 bg-secondary/10 text-sm font-bold text-secondary-foreground">
                          {getInitials(request.full_name)}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-foreground">
                      {request.full_name}
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{request.email}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">
                      {request.phone || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-md bg-primary/10 px-2 py-1 text-xs font-medium text-primary">
                        {request.category}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{request.commune}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">
                      {formatDate(request.created_at)}
                    </td>
                    <td className="px-4 py-3">
                      <AdminStatusBadge status={request.status} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        {request.status === "pending" && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleApprove(request.id)}
                              className="flex items-center gap-1 rounded-full bg-success/10 px-3 py-1.5 text-xs font-semibold text-success transition-colors hover:bg-success/20"
                              title="Approuver"
                            >
                              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                              Approuver
                            </button>
                            <button
                              type="button"
                              onClick={() => openRejectModal(request.id)}
                              className="flex items-center gap-1 rounded-full bg-destructive/10 px-3 py-1.5 text-xs font-semibold text-destructive transition-colors hover:bg-destructive/20"
                              title="Rejeter"
                            >
                              <UserX className="h-3.5 w-3.5" aria-hidden="true" />
                              Rejeter
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => navigate(`/superadmin/agences/${request.id}`)}
                          className="flex items-center gap-1 rounded-full border border-primary/25 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/20"
                          title="Voir profil"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          Voir
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Dialog open={rejectModalOpen} onOpenChange={(open) => !open && closeRejectModal()}>
        <DialogContent className="cf-card max-w-md" aria-describedby="reject-agency-description">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-foreground">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                <UserX className="h-5 w-5" aria-hidden="true" />
              </span>
              Rejeter la demande
            </DialogTitle>
            <DialogDescription id="reject-agency-description">
              Cette action est irréversible. Indiquez le motif du rejet.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2 py-2">
            <Label htmlFor="reject-motif">Motif du rejet *</Label>
            <Textarea
              id="reject-motif"
              placeholder="Ex : documents insuffisants, zone déjà couverte..."
              value={rejectMotif}
              onChange={(event) => setRejectMotif(event.target.value)}
              maxLength={500}
              className="min-h-[120px] resize-none"
              autoFocus
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Minimum 5 caractères requis</span>
              <span>{rejectMotif.length}/500 caractères</span>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" className="rounded-full" onClick={closeRejectModal} disabled={rejectLoading}>
              Annuler
            </Button>
            <Button
              variant="destructive"
              className="gap-2 rounded-full"
              onClick={confirmReject}
              disabled={rejectLoading || rejectMotif.trim().length < 5}
            >
              {rejectLoading ? (
                <RefreshCw className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <UserX className="h-4 w-4" aria-hidden="true" />
              )}
              {rejectLoading ? "Rejet en cours..." : "Confirmer le rejet"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </SuperAdminLayout>
  );
}
