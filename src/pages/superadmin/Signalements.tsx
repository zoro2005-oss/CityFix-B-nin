import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { SuperAdminLayout } from "@/components/superadmin/SuperAdminLayout";
import { AdminEmptyState, AdminLoading, AdminStatusBadge } from "@/components/superadmin/SuperAdminUI";
import { CheckCircle2, Eye, FileText, RefreshCw, Shield, XCircle } from "lucide-react";
import { toast } from "sonner";

const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:3001").replace(/\/$/, "");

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
  const [searchParams] = useSearchParams();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"pending" | "validated" | "rejected" | "citizen_confirmed">("pending");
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
    const token = localStorage.getItem("admin_token");
    const role = localStorage.getItem("admin_role");

    if (!token || role !== "super_admin") {
      navigate("/superadmin");
      return;
    }
    loadReports();
  }, [navigate]);

  useEffect(() => {
    const filterValue = searchParams.get("filter");
    if (filterValue === "pending" || filterValue === "validated" || filterValue === "rejected" || filterValue === "citizen_confirmed") {
      setFilter(filterValue as "pending" | "validated" | "rejected" | "citizen_confirmed");
    }
  }, [searchParams]);

  const loadReports = async () => {
    const token = localStorage.getItem("admin_token");
    if (!token) return;

    try {
      const response = await fetch(`${API_BASE_URL}/reports`, {
        headers: {
          "Authorization": `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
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
    const token = localStorage.getItem("admin_token");
    if (!token) return;

    try {
      const response = await fetch(`${API_BASE_URL}/reports/${reportId}/validate`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
      });

      if (response.ok) {
        toast.success("Signalement confirmé");
        loadReports();
      } else {
        toast.error("Échec de la confirmation");
      }
    } catch (error) {
      console.error("Erreur lors de la confirmation:", error);
      toast.error("Erreur lors de la confirmation");
    }
  };

  const handleReject = async (reportId: string, reason: string) => {
    const token = localStorage.getItem("admin_token");
    if (!token) return;

    try {
      const response = await fetch(`${API_BASE_URL}/reports/${reportId}/reject`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ rejection_reason: reason }),
      });

      if (response.ok) {
        toast.success("Signalement rejeté avec motif");
        loadReports();
      } else {
        toast.error("Échec du rejet");
      }
    } catch (error) {
      console.error("Erreur lors du rejet:", error);
      toast.error("Erreur lors du rejet");
    }
  };

  const handleConfirmReject = async () => {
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

      setShowRejectModal(false);
      setRejectionReason("");
      setSelectedReportId(null);
    } catch (error) {
      console.error("Erreur lors du rejet:", error);
      toast.error("Erreur lors du rejet");
    } finally {
      setIsRejecting(false);
    }
  };

  const filteredReports = useMemo(() => {
    let result: Report[] = [];

    switch (filter) {
      case "pending":
        result = reports.filter((report) =>
          report.status === "reported" || report.status === "pending"
        );
        break;
      case "validated":
        result = reports.filter((report) =>
          report.status === "confirmed" ||
          report.status === "validated" ||
          report.status === "resolved"
        );
        break;
      case "rejected":
        result = reports.filter((report) => report.status === "rejected");
        break;
      case "citizen_confirmed":
        result = reports.filter((report) =>
          report.status === "resolved" && (report.citizen_confirmed === 1 || report.citizen_confirmed === true)
        );
        break;
      default:
        result = reports.filter((report) =>
          report.status === "reported" || report.status === "pending"
        );
    }

    return result;
  }, [reports, filter]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <SuperAdminLayout
      title="Gestion des Signalements"
      subtitle={`${filteredReports.length} résultat(s) — ${filterOptions.find((option) => option.key === filter)?.label}`}
      icon={Shield}
      eyebrow="Modération"
      actions={
        <Button type="button" variant="outline" className="rounded-full" onClick={loadReports}>
          <RefreshCw className="h-4 w-4" />
          Actualiser
        </Button>
      }
    >
      <section className="cf-card mb-6 flex flex-wrap items-center gap-2 p-4 md:p-5">
        <span className="mr-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Filtrer
        </span>
        {filterOptions.map((option) => (
          <Button
            key={option.key}
            type="button"
            size="sm"
            variant={filter === option.key ? "default" : "ghost"}
            className={`rounded-full ${filter === option.key ? "" : "text-muted-foreground hover:text-foreground"}`}
            onClick={() => setFilter(option.key as typeof filter)}
          >
            {option.label}
          </Button>
        ))}
      </section>

      {loading ? (
        <AdminLoading label="Chargement des signalements..." />
      ) : filteredReports.length === 0 ? (
        <AdminEmptyState
          icon={FileText}
          title="Aucun signalement trouvé"
          description="Essayez un autre filtre"
        />
      ) : (
        <section className="cf-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px] text-sm">
              <thead className="sticky top-0 z-10 bg-card/95 backdrop-blur">
                <tr className="border-b border-border text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="px-4 py-4 text-left font-semibold">Photo</th>
                  <th className="px-4 py-4 text-left font-semibold">Titre</th>
                  <th className="px-4 py-4 text-left font-semibold">Description</th>
                  <th className="px-4 py-4 text-left font-semibold">Catégorie</th>
                  <th className="px-4 py-4 text-left font-semibold">Ville</th>
                  <th className="px-4 py-4 text-left font-semibold">Quartier</th>
                  <th className="px-4 py-4 text-left font-semibold">Date</th>
                  <th className="px-4 py-4 text-left font-semibold">Auteur</th>
                  <th className="px-4 py-4 text-left font-semibold">Statut</th>
                  <th className="px-4 py-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredReports.map((report, index) => (
                  <tr
                    key={report.id}
                    className={`border-b border-border/60 transition-colors hover:bg-primary/5 ${
                      index % 2 === 1 ? "bg-muted/30" : ""
                    }`}
                  >
                    <td className="px-4 py-3">
                      {report.image_url ? (
                        <img
                          src={`${API_BASE_URL}/${report.image_url.replace(/^\//, "")}`}
                          alt={report.title}
                          className="h-11 w-11 rounded-xl object-cover"
                        />
                      ) : (
                        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 font-semibold text-primary">
                          {report.title.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-medium text-foreground">{report.title}</td>
                    <td className="max-w-xs truncate px-4 py-3 text-muted-foreground">{report.description}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-full border border-primary/25 bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                        {report.category}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{report.city}</td>
                    <td className="px-4 py-3 text-muted-foreground">{report.address}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{formatDate(report.created_at)}</td>
                    <td className="px-4 py-3 text-muted-foreground">{report.reporter_name || "Anonyme"}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col items-start gap-1">
                        <AdminStatusBadge status={report.status} />
                        {(report.status === "resolved" && (report.citizen_confirmed === 1 || report.citizen_confirmed === true)) && (
                          <span className="text-[11px] font-medium text-success">Confirmé par le citoyen</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap justify-end gap-2">
                        {(report.status === "reported" || report.status === "pending") && (
                          <>
                            <Button
                              type="button"
                              size="sm"
                              className="rounded-full"
                              onClick={() => handleConfirm(report.id)}
                              title="Valider"
                            >
                              <CheckCircle2 />
                              Valider
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="destructive"
                              className="rounded-full"
                              onClick={() => {
                                setSelectedReportId(report.id);
                                setRejectionReason("");
                                setShowRejectModal(true);
                              }}
                              title="Rejeter"
                            >
                              <XCircle />
                              Rejeter
                            </Button>
                          </>
                        )}
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="rounded-full"
                          onClick={() => navigate(`/superadmin/signalements/${report.id}`)}
                          title="Voir détail"
                        >
                          <Eye />
                          Voir
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <Dialog open={showRejectModal} onOpenChange={setShowRejectModal}>
        <DialogContent className="cf-card sm:max-w-[520px]" aria-describedby="reject-modal-description">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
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
              onChange={(event) => setRejectionReason(event.target.value)}
              className="min-h-[120px] resize-none"
              disabled={isRejecting}
            />
            <div className="mt-2 flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                {rejectionReason.length} caractère{rejectionReason.length !== 1 ? "s" : ""}
              </span>
              {rejectionReason.length > 0 && rejectionReason.length < 5 && (
                <span className="text-warning">Minimum 5 caractères requis</span>
              )}
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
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
              type="button"
              variant="destructive"
              className="rounded-full"
              onClick={handleConfirmReject}
              disabled={!rejectionReason.trim() || rejectionReason.trim().length < 5 || isRejecting}
            >
              {isRejecting ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  Rejet en cours...
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4" />
                  Confirmer le rejet
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </SuperAdminLayout>
  );
}
