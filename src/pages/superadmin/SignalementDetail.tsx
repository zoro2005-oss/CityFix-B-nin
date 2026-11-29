import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { SuperAdminLayout } from "@/components/superadmin/SuperAdminLayout";
import {
  AdminEmptyState,
  AdminLoading,
  AdminRoleBadge,
  AdminStatusBadge,
} from "@/components/superadmin/SuperAdminUI";
import { Calendar, CheckCircle2, FileText, MapPin, User, XCircle } from "lucide-react";
import { toast } from "sonner";

const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:3001").replace(/\/$/, "");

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

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1 border-b border-border/60 py-3 last:border-0 sm:flex-row sm:gap-6">
      <dt className="w-40 shrink-0 text-sm font-medium text-muted-foreground">{label}</dt>
      <dd className="text-sm text-foreground">{children}</dd>
    </div>
  );
}

export default function SuperAdminSignalementDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [report, setReport] = useState<ReportDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [rejectionReason, setRejectionReason] = useState("");
  const [showRejectionModal, setShowRejectionModal] = useState(false);

  const loadReport = useCallback(async () => {
    const token = localStorage.getItem("admin_token");
    if (!token || !id) return;

    try {
      const response = await fetch(`${API_BASE_URL}/reports/${id}`, {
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
  }, [id, navigate]);

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    const role = localStorage.getItem("admin_role");

    if (!token || role !== "super_admin") {
      navigate("/superadmin");
      return;
    }

    if (!id) {
      navigate("/superadmin/signalements");
      return;
    }

    void loadReport();
  }, [id, navigate, loadReport]);

  const handleConfirm = async () => {
    const token = localStorage.getItem("admin_token");
    if (!token) {
      toast.error("Non authentifié");
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/reports/${id}/validate`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
      });

      if (response.ok) {
        toast.success("Signalement confirmé");
        loadReport();
      } else {
        toast.error("Échec de la confirmation");
      }
    } catch (error) {
      console.error("Erreur lors de la confirmation:", error);
      toast.error("Erreur lors de la confirmation");
    }
  };

  const handleReject = async () => {
    const token = localStorage.getItem("admin_token");
    if (!token) {
      toast.error("Non authentifié");
      return;
    }

    if (!rejectionReason || rejectionReason.trim() === "") {
      toast.error("Vous devez fournir un motif de rejet");
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/reports/${id}/reject`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ rejection_reason: rejectionReason.trim() }),
      });

      if (response.ok) {
        toast.success("Signalement rejeté");
        setRejectionReason("");
        setShowRejectionModal(false);
        loadReport();
      } else {
        toast.error("Échec du rejet");
      }
    } catch (error) {
      console.error("Erreur lors du rejet:", error);
      toast.error("Erreur lors du rejet");
    }
  };

  return (
    <SuperAdminLayout
      title="Détail du Signalement"
      subtitle={report ? `${report.category} · ${report.city}` : "Consultez et traitez le signalement sélectionné"}
      icon={FileText}
      eyebrow="Signalements"
      showBackButton
      onBack={() => navigate("/superadmin/signalements")}
    >
      {loading ? (
        <AdminLoading label="Chargement du signalement..." />
      ) : !report ? (
        <AdminEmptyState
          icon={FileText}
          title="Signalement non trouvé"
          description="Le signalement demandé est introuvable."
          action={
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              onClick={() => navigate("/superadmin/signalements")}
            >
              Retour aux signalements
            </Button>
          }
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <section className="cf-card p-6">
              <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-gradient">{report.title}</h2>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <AdminStatusBadge status={report.status} />
                    <span className="rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-semibold capitalize text-primary">
                      {report.category}
                    </span>
                  </div>
                </div>
              </div>

              <h3 className="cf-section-title mb-3 text-lg">Description</h3>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                {report.description}
              </p>

              <dl className="mt-6 border-t border-border pt-2">
                <DetailRow label="Localisation">
                  <span className="inline-flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                    <span>
                      {report.address}
                      <br />
                      {report.city}
                    </span>
                  </span>
                </DetailRow>

                {report.latitude && report.longitude ? (
                  <DetailRow label="Coordonnées GPS">
                    Lat: {Number(report.latitude).toFixed(6)} · Lng: {Number(report.longitude).toFixed(6)}
                  </DetailRow>
                ) : null}

                <DetailRow label="Créé le">
                  {new Date(report.created_at).toLocaleDateString("fr-FR", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </DetailRow>

                {report.updated_at ? (
                  <DetailRow label="Mis à jour le">
                    {new Date(report.updated_at).toLocaleDateString("fr-FR", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </DetailRow>
                ) : null}
              </dl>

              {(report.reporter_name || report.reporter_email) ? (
                <div className="mt-6 border-t border-border pt-6">
                  <h3 className="cf-section-title mb-4 text-lg">
                    <User className="h-5 w-5" />
                    Informations du signalant
                  </h3>
                  <div className="flex flex-wrap items-center gap-3 text-sm">
                    <AdminRoleBadge role="citizen" />
                    {report.reporter_name ? <span className="font-medium">{report.reporter_name}</span> : null}
                    {report.reporter_email ? (
                      <span className="text-muted-foreground">{report.reporter_email}</span>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </section>

            {report.image_url ? (
              <section className="cf-card p-6">
                <h3 className="cf-section-title mb-4 text-lg">Image du signalement</h3>
                <div className="overflow-hidden rounded-2xl border border-border/70 bg-muted/30">
                  <img
                    src={`${API_BASE_URL}/${report.image_url.replace(/^\//, "")}`}
                    alt={report.title}
                    className="max-h-96 w-full object-contain"
                  />
                </div>
              </section>
            ) : null}

            {report.audio_url ? (
              <section className="cf-card p-6">
                <h3 className="cf-section-title mb-4 text-lg">Enregistrement audio</h3>
                <div className="rounded-2xl border border-border/70 bg-muted/30 p-4">
                  <audio controls className="w-full">
                    <source src={`${API_BASE_URL}/${report.audio_url.replace(/^\//, "")}`} type="audio/mpeg" />
                    <source src={`${API_BASE_URL}/${report.audio_url.replace(/^\//, "")}`} type="audio/wav" />
                    <source src={`${API_BASE_URL}/${report.audio_url.replace(/^\//, "")}`} type="audio/mp4" />
                    Votre navigateur ne supporte pas l'élément audio.
                  </audio>
                </div>
              </section>
            ) : null}

            {((report.latitude && report.longitude) || (report.address && report.city)) ? (
              <section className="cf-card p-6">
                <h3 className="cf-section-title mb-4 text-lg">
                  <MapPin className="h-5 w-5" />
                  Localisation sur la carte
                </h3>
                <div className="overflow-hidden rounded-2xl border border-border/70">
                  <iframe
                    title="Carte du signalement"
                    width="100%"
                    height="300"
                    loading="lazy"
                    src={
                      report.latitude && report.longitude
                        ? `https://maps.google.com/maps?q=${report.latitude},${report.longitude}&z=15&output=embed`
                        : `https://maps.google.com/maps?q=${encodeURIComponent(report.address + ", " + report.city)}&z=15&output=embed`
                    }
                    style={{ border: 0 }}
                    allowFullScreen
                  />
                </div>
              </section>
            ) : null}
          </div>

          <div className="space-y-6">
            <section className="cf-card p-6">
              <h3 className="cf-section-title mb-5 text-lg">Actions</h3>
              <div className="space-y-3">
                {(report.status === "reported" || report.status === "pending") ? (
                  <>
                    <Button type="button" className="w-full rounded-full" onClick={handleConfirm}>
                      <CheckCircle2 />
                      Confirmer le signalement
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      className="w-full rounded-full"
                      onClick={() => setShowRejectionModal(true)}
                    >
                      <XCircle />
                      Rejeter le signalement
                    </Button>
                  </>
                ) : null}

                {report.status === "confirmed" ? (
                  <p className="py-4 text-center text-sm text-muted-foreground">Ce signalement a été confirmé</p>
                ) : null}

                {report.status === "rejected" ? (
                  <p className="py-4 text-center text-sm text-muted-foreground">Ce signalement a été rejeté</p>
                ) : null}

                {(report.status === "in_progress" || report.status === "resolved") ? (
                  <p className="py-4 text-center text-sm text-muted-foreground">
                    Ce signalement est en cours de traitement
                  </p>
                ) : null}

                <Button
                  type="button"
                  variant="outline"
                  className="w-full rounded-full"
                  onClick={() => {
                    if (report.latitude && report.longitude) {
                      window.open(`https://www.google.com/maps?q=${Number(report.latitude)},${Number(report.longitude)}`, "_blank");
                    } else if (report.address && report.city) {
                      window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(report.address + ", " + report.city)}`, "_blank");
                    }
                  }}
                >
                  <MapPin />
                  Voir sur Google Maps
                </Button>
              </div>
            </section>

            {showRejectionModal ? (
              <section className="cf-card border-destructive/30 p-6">
                <h3 className="cf-section-title mb-4 text-lg text-destructive">
                  <XCircle className="h-5 w-5" />
                  Motif du rejet
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Pourquoi rejetez-vous ce signalement ?
                    </label>
                    <Textarea
                      value={rejectionReason}
                      onChange={(event) => setRejectionReason(event.target.value)}
                      placeholder="Ex: Image floue, description insuffisante, doublon, etc."
                      className="min-h-[120px]"
                      required
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      className="flex-1 rounded-full"
                      onClick={() => {
                        setShowRejectionModal(false);
                        setRejectionReason("");
                      }}
                    >
                      Annuler
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      className="flex-1 rounded-full"
                      onClick={handleReject}
                      disabled={!rejectionReason.trim()}
                    >
                      Confirmer le rejet
                    </Button>
                  </div>
                </div>
              </section>
            ) : null}
          </div>
        </div>
      )}
    </SuperAdminLayout>
  );
}
