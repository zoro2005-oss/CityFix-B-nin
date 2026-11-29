import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Edit2,
  Loader2,
  MapPin,
  MessageCircle,
  Mic,
  Navigation,
  ShieldCheck,
  ThumbsUp,
  User,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import { toast } from "sonner";

import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { StatusBadge } from "@/components/reports/StatusBadge";
import { ReportImage } from "@/components/design/ReportImage";
import { CategoryIcon } from "@/components/design/CategoryIcon";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { useReportsBackend } from "@/hooks/useReportsBackend";
import { CATEGORY_LABELS, type Report, type ReportCategory, type ReportStatus } from "@/types/report";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

function MiniStat({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border border-border/70 bg-muted/30 p-4">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <p className="mt-3 text-2xl font-extrabold tracking-tight">{value}</p>
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
    </div>
  );
}

function InfoRow({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 text-sm">
      <span className="flex items-center gap-2 text-muted-foreground">
        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
        {label}
      </span>
      <span className="max-w-[60%] text-right font-medium">{children}</span>
    </div>
  );
}

export default function MonSignalementDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { reports, loading } = useReportsBackend();
  const [feedbackEnvoye, setFeedbackEnvoye] = useState(false);
  const [showMotifForm, setShowMotifForm] = useState(false);
  const [motif, setMotif] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statutLocal, setStatutLocal] = useState<string | null>(null);

  const report = reports?.find((item: Report) => item.id === id);

  const handleEditClick = () => {
    navigate(`/signaler?edit=${id}`);
  };

  const handleOui = async () => {
    if (!id) return;
    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/dashboard/reports/${id}/citizen-feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reponse: "oui", token: "dashboard" }),
      });
      if (res.ok) {
        setFeedbackEnvoye(true);
        setStatutLocal("resolved");
        toast.success("Merci ! Votre confirmation a été enregistrée.");
      } else {
        toast.error("Erreur lors de l'envoi");
      }
    } catch {
      toast.error("Erreur réseau");
    } finally {
      setSubmitting(false);
    }
  };

  const handleNonSubmit = async () => {
    if (!motif.trim()) {
      toast.error("Veuillez expliquer pourquoi le problème n'est pas résolu");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/dashboard/reports/${id}/citizen-feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reponse: "non", motif: motif.trim(), token: "dashboard" }),
      });
      if (res.ok) {
        setFeedbackEnvoye(true);
        setStatutLocal("rejected");
        setShowMotifForm(false);
        toast.success("Votre retour a été transmis à l'administrateur municipal.");
      } else {
        toast.error("Erreur lors de l'envoi");
      }
    } catch {
      toast.error("Erreur réseau");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" aria-label="Chargement" />
        </div>
      </Layout>
    );
  }

  if (!report) {
    return (
      <Layout>
        <div className="container py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-primary/10 text-primary">
            <AlertTriangle className="h-8 w-8" aria-hidden="true" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-bold">Signalement introuvable</h1>
          <p className="mt-2 text-sm text-muted-foreground">Ce signalement n'est plus disponible.</p>
          <Button className="mt-6 gap-2 rounded-full" onClick={() => navigate("/mes-signalements")}>
            <ArrowLeft className="h-4 w-4" />
            Retour à mes signalements
          </Button>
        </div>
      </Layout>
    );
  }

  const statutEffectif = (statutLocal ?? report.status) as ReportStatus;
  const createdDate = new Date(report.createdAt);
  const hasValidDate = !Number.isNaN(createdDate.getTime());
  const relativeDate = hasValidDate
    ? formatDistanceToNow(createdDate, { addSuffix: true, locale: fr })
    : "Date invalide";
  const fullDate = hasValidDate
    ? format(createdDate, "dd MMMM yyyy 'à' HH:mm", { locale: fr })
    : "Date invalide";
  const votes = report.votesCount ?? report.votes ?? 0;

  return (
    <Layout>
      <div className="container py-6 md:py-10">
        <ScrollReveal>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <Button
              variant="ghost"
              onClick={() => navigate("/mes-signalements")}
              className="gap-2 rounded-full border border-border/60 bg-card/60 px-4 backdrop-blur-md hover:bg-card"
            >
              <ArrowLeft className="h-4 w-4" />
              Mes signalements
            </Button>
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Détail du signalement
            </span>
          </div>
        </ScrollReveal>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-6">
            <ScrollReveal delay={0.05}>
              <section className="relative overflow-hidden rounded-[28px] border border-border/60 bg-card/70 shadow-[0_18px_55px_rgba(15,23,42,0.08)] backdrop-blur-md dark:border-white/10 dark:bg-white/[0.04]">
                <ReportImage src={report.imageUrl} alt={report.title} className="h-[260px] w-full md:h-[380px]" />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background via-background/70 to-transparent p-6 pt-24">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={statutEffectif} />
                    <Badge variant="outline" className="gap-1.5 rounded-full bg-card/70 backdrop-blur-md">
                      <CategoryIcon category={report.category} className="h-3.5 w-3.5 text-primary" />
                      {CATEGORY_LABELS[report.category as ReportCategory] ?? report.category}
                    </Badge>
                  </div>
                  <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight md:text-4xl">
                    {report.title}
                  </h1>
                  <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="h-4 w-4" aria-hidden="true" />
                      {report.address || report.city}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-4 w-4" aria-hidden="true" />
                      {relativeDate}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <User className="h-4 w-4" aria-hidden="true" />
                      {report.authorName ?? report.reporterName ?? "Citoyen"}
                    </span>
                  </div>
                </div>
              </section>
            </ScrollReveal>

            <ScrollReveal delay={0.1}>
              <section className="cf-card rounded-[24px] p-6 md:p-8">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Description</p>
                    <h2 className="mt-1 font-display text-xl font-bold">Détails du signalement</h2>
                  </div>
                  {(report.status === "pending" || report.status === "rejected") && (
                    <Button className="gap-2 rounded-full" onClick={handleEditClick}>
                      <Edit2 className="h-4 w-4" />
                      Modifier
                    </Button>
                  )}
                </div>
                <p className="mt-5 whitespace-pre-wrap text-base leading-relaxed text-muted-foreground">
                  {report.description}
                </p>
                {report.audioUrl && (
                  <div className="mt-6 flex items-start gap-3 rounded-2xl border border-primary/15 bg-primary/5 p-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Mic className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="flex-1">
                      <p className="text-sm font-semibold">Note audio du signalement</p>
                      <audio controls src={report.audioUrl} className="mt-3 w-full" />
                    </div>
                  </div>
                )}
              </section>
            </ScrollReveal>

            <ScrollReveal delay={0.15}>
              <section className="cf-card rounded-[24px] p-6 md:p-8">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <MessageCircle className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-display text-lg font-bold">Commentaires</h2>
                    <p className="text-sm text-muted-foreground">
                      Les échanges avec l'administration apparaîtront ici.
                    </p>
                  </div>
                </div>
                <div className="mt-5 rounded-2xl border border-dashed border-border/70 p-8 text-center text-sm text-muted-foreground">
                  Aucun commentaire pour le moment.
                </div>
              </section>
            </ScrollReveal>
          </div>

          <aside className="space-y-6">
            <ScrollReveal delay={0.1} direction="left">
              <section className="cf-card rounded-[24px] p-6 xl:sticky xl:top-6">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Aperçu</p>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <MiniStat icon={ThumbsUp} label="Votes" value={votes} />
                  <MiniStat icon={MessageCircle} label="Commentaires" value={report.commentsCount ?? 0} />
                </div>
                <div className="mt-5 space-y-3 border-t border-border/70 pt-5">
                  <InfoRow icon={Navigation} label="Ville">{report.city}</InfoRow>
                  <InfoRow icon={MapPin} label="Adresse">{report.address}</InfoRow>
                  <InfoRow icon={Clock} label="Publié">{fullDate}</InfoRow>
                  <InfoRow icon={ShieldCheck} label="Statut">
                    <StatusBadge status={statutEffectif} />
                  </InfoRow>
                </div>
              </section>
            </ScrollReveal>

            <ScrollReveal delay={0.15} direction="left">
              <section className="cf-card rounded-[24px] p-6">
                {statutEffectif === "resolved" && !feedbackEnvoye && (
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-5 dark:border-emerald-500/20 dark:bg-emerald-500/10">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="text-sm font-bold text-emerald-900 dark:text-emerald-100">Vérification terrain</h3>
                        <p className="text-xs text-emerald-800/80 dark:text-emerald-200/80">
                          Le problème a-t-il vraiment été résolu ?
                        </p>
                      </div>
                    </div>

                    {!showMotifForm ? (
                      <div className="mt-5 grid grid-cols-2 gap-2">
                        <Button
                          onClick={handleOui}
                          disabled={submitting}
                          className="gap-1.5 rounded-full bg-emerald-600 text-white hover:bg-emerald-700"
                        >
                          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                          Oui
                        </Button>
                        <Button
                          onClick={() => setShowMotifForm(true)}
                          disabled={submitting}
                          variant="outline"
                          className="gap-1.5 rounded-full border-red-200 text-red-600 hover:bg-red-50 dark:border-red-500/30 dark:hover:bg-red-500/10"
                        >
                          <XCircle className="h-4 w-4" />
                          Non
                        </Button>
                      </div>
                    ) : (
                      <div className="mt-5 space-y-3">
                        <p className="text-xs font-semibold text-red-700 dark:text-red-300">
                          Expliquez pourquoi le problème n'est pas résolu
                        </p>
                        <Textarea
                          value={motif}
                          onChange={(event) => setMotif(event.target.value)}
                          placeholder="Ex : le lampadaire est toujours cassé..."
                          className="min-h-[100px] rounded-2xl text-sm"
                        />
                        <div className="flex gap-2">
                          <Button
                            onClick={handleNonSubmit}
                            disabled={submitting || !motif.trim()}
                            className="flex-1 gap-1.5 rounded-full bg-red-600 text-white hover:bg-red-700"
                          >
                            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                            Envoyer
                          </Button>
                          <Button
                            onClick={() => {
                              setShowMotifForm(false);
                              setMotif("");
                            }}
                            variant="outline"
                            className="rounded-full"
                            disabled={submitting}
                          >
                            Annuler
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {feedbackEnvoye && statutEffectif === "resolved" && (
                  <div className="flex flex-col items-center rounded-2xl border border-emerald-200 bg-emerald-50/80 p-5 text-center dark:border-emerald-500/20 dark:bg-emerald-500/10">
                    <CheckCircle2 className="h-8 w-8 text-emerald-600 dark:text-emerald-300" aria-hidden="true" />
                    <p className="mt-2 text-sm font-semibold text-emerald-900 dark:text-emerald-100">
                      Merci pour votre confirmation !
                    </p>
                  </div>
                )}

                {feedbackEnvoye && statutEffectif === "rejected" && (
                  <div className="rounded-2xl border border-orange-200 bg-orange-50/80 p-5 text-center dark:border-orange-500/20 dark:bg-orange-500/10">
                    <p className="text-sm font-medium text-orange-900 dark:text-orange-100">
                      Votre retour a été transmis à l'administrateur municipal. Il va reprendre le traitement.
                    </p>
                  </div>
                )}

                {String(statutEffectif).toLowerCase().includes("reject") && !feedbackEnvoye && (
                  <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50/80 p-5 dark:border-red-500/20 dark:bg-red-500/10">
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-300" aria-hidden="true" />
                    <div>
                      <h4 className="text-sm font-bold text-red-900 dark:text-red-100">Motif du rejet</h4>
                      <p className="mt-1 text-sm leading-relaxed text-red-800 dark:text-red-200">
                        {report.rejectionReason || "Aucun motif fourni par l'administration"}
                      </p>
                    </div>
                  </div>
                )}

                {statutEffectif !== "resolved" && !feedbackEnvoye && !String(statutEffectif).toLowerCase().includes("reject") && (
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Ce signalement est en cours de traitement. Vous serez informé dès qu'une mise à jour sera disponible.
                  </p>
                )}
              </section>
            </ScrollReveal>
          </aside>
        </div>
      </div>
    </Layout>
  );
}
