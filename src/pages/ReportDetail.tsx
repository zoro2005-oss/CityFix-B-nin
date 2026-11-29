import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { format, formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import { toast } from "sonner";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import {
  AlertTriangle,
  ArrowLeft,
  Clock,
  Edit,
  ExternalLink,
  Loader2,
  MapPin,
  MessageCircle,
  Mic,
  Navigation,
  ShieldCheck,
  ThumbsUp,
  User,
  type LucideIcon,
} from "lucide-react";

import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/reports/StatusBadge";
import { CommentsList } from "@/components/comments/CommentsList";
import { CategoryIcon } from "@/components/design/CategoryIcon";
import { ReportImage } from "@/components/design/ReportImage";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";
import { useReportsBackend } from "@/hooks/useReportsBackend";
import { useVote } from "@/hooks/useVote";
import { CATEGORY_LABELS, type ReportCategory } from "@/types/report";
import { cn } from "@/lib/utils";

function MiniStat({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border border-border/70 bg-muted/30 p-4">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <p className="mt-3 truncate text-2xl font-extrabold tracking-tight">{value}</p>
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

function DetailShell({
  withLayout,
  children,
}: {
  withLayout: boolean;
  children: React.ReactNode;
}) {
  return withLayout ? <DetailShell withLayout={withLayout}>{children}</DetailShell> : <>{children}</>;
}

export default function ReportDetail({ withLayout = true }: { withLayout?: boolean }) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useCitizenAuth();
  const { reports, loading } = useReportsBackend();
  const report = reports.find((item) => item.id === id);
  const { hasVoted, toggleVote, isLoading: isVoting } = useVote(id ?? "");

  const reportVotes = report?.votes;
  const [localVotes, setLocalVotes] = useState<number | null>(null);

  useEffect(() => {
    if (typeof reportVotes === "number") setLocalVotes(reportVotes);
  }, [reportVotes]);

  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent).detail;
      if (detail.reportId === id) setLocalVotes(detail.votes);
    };
    window.addEventListener("vote-updated", handler);
    return () => window.removeEventListener("vote-updated", handler);
  }, [id]);

  const handleVote = () => {
    if (!user) {
      toast.error("Connectez-vous pour voter");
      return;
    }
    toggleVote();
  };

  if (loading) {
    return (
      <DetailShell withLayout={withLayout}>
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" aria-label="Chargement" />
        </div>
      </DetailShell>
    );
  }

  if (!report) {
    return (
      <DetailShell withLayout={withLayout}>
        <div className="container py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-primary/10 text-primary">
            <AlertTriangle className="h-8 w-8" aria-hidden="true" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-bold">Signalement introuvable</h1>
          <p className="mt-2 text-sm text-muted-foreground">Ce signalement n'est plus disponible.</p>
          <Button
            className="mt-6 gap-2 rounded-full"
            onClick={() => navigate(withLayout ? "/carte" : "/municipal/liste-signalements")}
          >
            <ArrowLeft className="h-4 w-4" />
            {withLayout ? "Retour à la carte" : "Retour à la liste"}
          </Button>
        </div>
      </DetailShell>
    );
  }

  const createdDate = new Date(report.createdAt);
  const hasValidDate = !Number.isNaN(createdDate.getTime());
  const relativeDate = hasValidDate
    ? formatDistanceToNow(createdDate, { addSuffix: true, locale: fr })
    : "Date invalide";
  const fullDate = hasValidDate
    ? format(createdDate, "dd MMMM yyyy 'à' HH:mm", { locale: fr })
    : "Date invalide";
  const latitude = Number(report.latitude);
  const longitude = Number(report.longitude);
  const hasCoordinates = Number.isFinite(latitude) && Number.isFinite(longitude);
  const voteCount = localVotes ?? report.votesCount ?? report.votes ?? 0;

  return (
    <DetailShell withLayout={withLayout}>
      <div className="container py-6 md:py-10">
        <ScrollReveal>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <Button
              variant="ghost"
              onClick={() => navigate(-1)}
              className="gap-2 rounded-full border border-border/60 bg-card/60 px-4 backdrop-blur-md hover:bg-card"
            >
              <ArrowLeft className="h-4 w-4" />
              Retour
            </Button>
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              {withLayout ? "Signalement public" : "Détail du signalement — Espace municipal"}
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
                    <StatusBadge status={report.status} />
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
                    <h2 className="mt-1 font-display text-xl font-bold">À propos de ce signalement</h2>
                  </div>
                  {withLayout && report.status === "rejected" && (
                    <Button
                      className="gap-2 rounded-full bg-amber-500 text-white hover:bg-amber-600"
                      onClick={() => navigate(`/signaler?edit=${report.id}`)}
                    >
                      <Edit className="h-4 w-4" />
                      Modifier mon signalement
                    </Button>
                  )}
                </div>
                <p className="mt-5 whitespace-pre-wrap text-base leading-relaxed text-muted-foreground">
                  {report.description}
                </p>
                {withLayout && report.status === "rejected" && (
                  <p className="mt-3 text-xs text-muted-foreground">
                    Vous pouvez corriger et renvoyer votre signalement.
                  </p>
                )}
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
                <CommentsList reportId={report.id} />
              </section>
            </ScrollReveal>
          </div>

          <aside className="space-y-6">
            <ScrollReveal delay={0.1} direction="left">
              <section className="cf-card rounded-[24px] p-6 xl:sticky xl:top-6">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Aperçu</p>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <MiniStat icon={ThumbsUp} label="Votes" value={voteCount} />
                  <MiniStat icon={MessageCircle} label="Commentaires" value={report.commentsCount ?? 0} />
                </div>

                <div className="mt-5 space-y-3 border-t border-border/70 pt-5">
                  <InfoRow icon={Navigation} label="Ville">{report.city}</InfoRow>
                  <InfoRow icon={MapPin} label="Adresse">{report.address}</InfoRow>
                  <InfoRow icon={Clock} label="Publié">{fullDate}</InfoRow>
                  <InfoRow icon={ShieldCheck} label="Statut">
                    <StatusBadge status={report.status} />
                  </InfoRow>
                </div>

                {withLayout ? (
                  <Button
                    variant={hasVoted ? "default" : "outline"}
                    className="mt-5 w-full gap-2 rounded-full"
                    onClick={handleVote}
                    disabled={isVoting}
                  >
                    <ThumbsUp className={cn("h-4 w-4", hasVoted && "fill-current")} aria-hidden="true" />
                    {hasVoted ? "Vote enregistré" : "Voter pour ce signalement"}
                    <span className="ml-auto font-semibold">{voteCount}</span>
                  </Button>
                ) : (
                  <p className="mt-5 flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2.5 text-xs font-semibold text-primary">
                    <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                    {voteCount} vote{voteCount > 1 ? "s" : ""} citoyen{voteCount > 1 ? "s" : ""}
                  </p>
                )}
              </section>
            </ScrollReveal>

            <ScrollReveal delay={0.15} direction="left">
              <section className="cf-card rounded-[24px] p-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-display text-lg font-bold">Localisation</h2>
                    <p className="text-sm text-muted-foreground">{report.city}</p>
                  </div>
                </div>

                {hasCoordinates && (
                  <div className="mt-5 overflow-hidden rounded-2xl border border-border/70">
                    <MapContainer
                      center={[latitude, longitude]}
                      zoom={15}
                      scrollWheelZoom={false}
                      style={{ height: "250px", width: "100%" }}
                    >
                      <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />
                      <Marker position={[latitude, longitude]}>
                        <Popup>
                          <div className="text-sm">
                            <strong>{report.title}</strong>
                            <br />
                            {report.address}
                          </div>
                        </Popup>
                      </Marker>
                    </MapContainer>
                  </div>
                )}

                <p className="mt-3 text-xs text-muted-foreground">
                  {hasCoordinates
                    ? `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`
                    : "Coordonnées non disponibles"}
                </p>

                {hasCoordinates && (
                  <a
                    href={`https://www.google.com/maps?q=${latitude},${longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 flex items-center justify-center gap-2 rounded-full bg-primary/10 px-4 py-2.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/20"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    Ouvrir dans Google Maps
                  </a>
                )}
              </section>
            </ScrollReveal>
          </aside>
        </div>
      </div>
    </DetailShell>
  );
}
