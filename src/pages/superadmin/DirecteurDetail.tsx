import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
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
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  User,
  UserX,
  XCircle,
  type LucideIcon,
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

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

function DetailRow({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-border/60 bg-background/50 p-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
        <p className="mt-1 break-words text-sm font-medium text-foreground">{value}</p>
      </div>
    </div>
  );
}

export default function SuperAdminDirecteurDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { token: contextToken } = useSuperAdminAuth();
  const token = contextToken || localStorage.getItem("admin_token");
  const [director, setDirector] = useState<DirectorDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectMotif, setRejectMotif] = useState("");
  const [rejectLoading, setRejectLoading] = useState(false);

  const loadDirector = useCallback(async (currentToken: string) => {
    try {
      const response = await fetch(`${API_URL}/admin/director-requests/${id}`, {
        headers: { Authorization: `Bearer ${currentToken}` },
      });

      if (response.ok) {
        const data = await response.json();
        setDirector(data);
      } else {
        toast.error("Impossible de charger les détails");
        navigate("/superadmin/directeurs");
      }
    } catch {
      toast.error("Erreur de connexion");
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    if (!token || localStorage.getItem("admin_role") !== "super_admin") {
      navigate("/superadmin");
      return;
    }
    void loadDirector(token);
  }, [token, navigate, id, loadDirector]);

  const handleApprove = async () => {
    if (!token) return;

    try {
      const response = await fetch(`${API_URL}/admin/director-requests/${id}/approve`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        toast.success("Demande approuvée");
        loadDirector(token);
      } else {
        toast.error("Échec de l'approbation");
      }
    } catch {
      toast.error("Erreur lors de l'approbation");
    }
  };

  const openRejectModal = () => {
    setRejectMotif("");
    setRejectModalOpen(true);
  };

  const confirmReject = async () => {
    if (!token) return;
    if (!rejectMotif.trim()) {
      toast.error("Veuillez saisir un motif");
      return;
    }
    if (rejectMotif.trim().length < 5) {
      toast.error("Le motif doit contenir au moins 5 caractères");
      return;
    }

    try {
      setRejectLoading(true);
      const response = await fetch(`${API_URL}/admin/director-requests/${id}/reject`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ motif: rejectMotif.trim() }),
      });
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

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  return (
    <SuperAdminLayout
      title="Détail du directeur"
      subtitle="Consultez la demande et prenez une décision en toute connaissance de cause."
      icon={User}
      eyebrow="Demandes d'agences"
      showBackButton
      onBack={() => navigate("/superadmin/directeurs")}
    >
      {loading ? (
        <AdminLoading label="Chargement des détails..." />
      ) : !director ? (
        <AdminEmptyState
          title="Demande non trouvée"
          description="Cette demande n'est plus disponible."
          icon={UserX}
          action={
            <Button variant="outline" className="rounded-full" onClick={() => navigate("/superadmin/directeurs")}>
              Retour aux demandes
            </Button>
          }
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <section className="cf-card p-6 lg:col-span-2">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Demandeur</p>
                <h2 className="cf-section-title mt-2 text-xl">{director.full_name || "Demandeur"}</h2>
                <p className="mt-2 text-sm text-muted-foreground">{director.email || "Email non renseigné"}</p>
              </div>
              <AdminStatusBadge status={director.status} />
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <DetailRow
                icon={User}
                label="Nom complet"
                value={director.full_name || "Non renseigné"}
              />
              <DetailRow icon={Mail} label="Email" value={director.email || "Non renseigné"} />
              {director.phone && <DetailRow icon={Phone} label="Téléphone" value={director.phone} />}
              <DetailRow icon={Calendar} label="Date de demande" value={formatDate(director.created_at)} />
            </div>

            <div className="mt-6 border-t border-border/60 pt-5">
              <h3 className="cf-section-title text-base">
                <ClipboardList className="h-5 w-5 text-primary" aria-hidden="true" />
                Détails de la demande
              </h3>
              <dl className="mt-4 grid gap-x-8 sm:grid-cols-2">
                <div className="flex items-center justify-between gap-4 border-b border-border/50 py-3">
                  <dt className="text-sm text-muted-foreground">Catégorie</dt>
                  <dd className="text-sm font-medium">{getCategoryLabel(director.category)}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 border-b border-border/50 py-3">
                  <dt className="text-sm text-muted-foreground">Département</dt>
                  <dd className="text-sm font-medium">{director.department}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 border-b border-border/50 py-3">
                  <dt className="text-sm text-muted-foreground">Commune</dt>
                  <dd className="flex items-center gap-2 text-sm font-medium">
                    <MapPin className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                    {director.commune}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 border-b border-border/50 py-3">
                  <dt className="text-sm text-muted-foreground">Statut</dt>
                  <dd>
                    <AdminStatusBadge status={director.status} />
                  </dd>
                </div>
              </dl>
            </div>
          </section>

          <section className="cf-card h-fit p-6">
            <h2 className="cf-section-title text-lg">Actions</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Acceptez ou refusez cette demande d'agence de service.
            </p>

            <div className="mt-5 space-y-3">
              {director.status === "pending" && (
                <>
                  <Button className="w-full gap-2 rounded-full" onClick={handleApprove}>
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Approuver la demande
                  </Button>
                  <Button
                    variant="destructive"
                    className="w-full gap-2 rounded-full"
                    onClick={openRejectModal}
                  >
                    <XCircle className="h-4 w-4" aria-hidden="true" />
                    Rejeter la demande
                  </Button>
                </>
              )}

              {director.status === "approved" && (
                <div className="py-4 text-center">
                  <CheckCircle2 className="mx-auto mb-2 h-12 w-12 text-success" aria-hidden="true" />
                  <p className="font-semibold text-success">Demande approuvée</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Cet utilisateur est maintenant directeur
                  </p>
                </div>
              )}

              {director.status === "rejected" && (
                <div className="py-4 text-center">
                  <XCircle className="mx-auto mb-2 h-12 w-12 text-destructive" aria-hidden="true" />
                  <p className="font-semibold text-destructive">Demande rejetée</p>
                  <p className="mt-1 text-sm text-muted-foreground">Cette demande a été refusée</p>
                </div>
              )}

              <Button
                variant="outline"
                className="w-full gap-2 rounded-full"
                onClick={() => navigate("/superadmin/directeurs")}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Retour aux demandes
              </Button>
            </div>
          </section>
        </div>
      )}

      <Dialog open={rejectModalOpen} onOpenChange={(open) => setRejectModalOpen(open)}>
        <DialogContent className="cf-card max-w-md" aria-describedby="reject-director-description">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-foreground">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                <XCircle className="h-5 w-5" aria-hidden="true" />
              </span>
              Rejeter la demande
            </DialogTitle>
            <DialogDescription id="reject-director-description">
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
            <Button
              variant="outline"
              className="rounded-full"
              onClick={() => setRejectModalOpen(false)}
              disabled={rejectLoading}
            >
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
                <XCircle className="h-4 w-4" aria-hidden="true" />
              )}
              {rejectLoading ? "Rejet en cours..." : "Confirmer le rejet"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </SuperAdminLayout>
  );
}
