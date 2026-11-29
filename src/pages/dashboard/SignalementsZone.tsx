import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  AlertTriangle, ArrowRight, Building2, CheckCircle2, ClipboardList,
  Loader2, MapPin, MapPinned, RefreshCw, Search, Wrench,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SectionHeading } from "@/components/design/SectionHeading";
import { SignalementCard } from "@/components/dashboard/SignalementCard";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/animations/ScrollReveal";
import { useMunicipalReports } from "@/hooks/useMunicipalReports";
import { useMunicipalAuth } from "@/hooks/useMunicipalAuth";
import { CATEGORY_LABELS, type Report } from "@/types/report";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type StatusFilter = "all" | "confirmed" | "in_progress" | "resolved" | "rejected";
type Tone = "primary" | "warning" | "info" | "success" | "destructive";

const statusLabelMap: Record<string, string> = {
  confirmed: "À traiter",
  in_progress: "En cours",
  resolved: "Résolu",
  rejected: "Contesté",
};

const toneClasses: Record<Tone, { icon: string; orb: string; text: string }> = {
  primary: { icon: "bg-primary/10 text-primary", orb: "bg-primary/10", text: "text-primary" },
  warning: { icon: "bg-warning/10 text-warning", orb: "bg-warning/10", text: "text-warning" },
  info: { icon: "bg-info/10 text-info", orb: "bg-info/10", text: "text-info" },
  success: { icon: "bg-success/10 text-success", orb: "bg-success/10", text: "text-success" },
  destructive: { icon: "bg-destructive/10 text-destructive", orb: "bg-destructive/10", text: "text-destructive" },
};

function getStatusBadgeClass(status: string) {
  const base = "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold shadow-sm";
  const classes: Record<string, string> = {
    confirmed: "border-warning/25 bg-warning/10 text-warning",
    in_progress: "border-info/25 bg-info/10 text-info",
    resolved: "border-success/25 bg-success/10 text-success",
    rejected: "border-destructive/25 bg-destructive/10 text-destructive",
  };
  return `${base} ${classes[status] ?? "border-border bg-muted text-muted-foreground"}`;
}

function getErrorCode(error: unknown): unknown {
  if (typeof error !== "object" || error === null) return undefined;
  const candidate = error as { code?: unknown; response?: { data?: { code?: unknown } } };
  return candidate.code ?? candidate.response?.data?.code;
}

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

interface ZoneStatCardProps {
  label: string;
  value: number;
  caption: string;
  icon: LucideIcon;
  tone: Tone;
  active: boolean;
  onClick: () => void;
  index: number;
}

function ZoneStatCard({ label, value, caption, icon: Icon, tone, active, onClick, index }: ZoneStatCardProps) {
  const palette = toneClasses[tone];

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: index * 0.06 }}
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "group relative h-full overflow-hidden rounded-[22px] border p-5 text-left shadow-[0_14px_45px_rgba(15,23,42,0.06)] transition-all hover:-translate-y-1 dark:shadow-[0_14px_45px_rgba(0,0,0,0.18)]",
        active ? "border-primary/50 bg-primary/[0.06]" : "border-border/60 bg-card dark:border-white/10 dark:bg-white/[0.04]",
      )}
    >
      <div className={cn("absolute -right-10 -top-10 h-32 w-32 rounded-full blur-2xl transition-transform duration-500 group-hover:scale-125", palette.orb)} aria-hidden="true" />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-muted-foreground">{label}</p>
          <p className="mt-2 text-3xl font-extrabold tracking-tight">{value}</p>
          <p className={cn("mt-1 text-[11px] font-semibold", palette.text)}>{caption}</p>
        </div>
        <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl", palette.icon)}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
    </motion.button>
  );
}

export default function SignalementsZone() {
  const navigate = useNavigate();
  const { municipal: user } = useMunicipalAuth();
  const { reports, loading, refetch, updateStatus } = useMunicipalReports();
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");
  const [updatingReportId, setUpdatingReportId] = useState<string | null>(null);

  const stats = useMemo(() => ({
    total: reports.length,
    confirmed: reports.filter((report) => report.status === "confirmed").length,
    inProgress: reports.filter((report) => report.status === "in_progress").length,
    resolved: reports.filter((report) => report.status === "resolved").length,
    rejected: reports.filter((report) => report.status === "rejected").length,
  }), [reports]);

  const filteredReports = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("fr-FR");
    return reports.filter((report) => {
      const matchesStatus = filter === "all" || report.status === filter;
      const haystack = [
        report.title,
        report.description,
        report.city,
        report.address,
        CATEGORY_LABELS[report.category],
      ].filter(Boolean).join(" ").toLocaleLowerCase("fr-FR");
      return matchesStatus && (!query || haystack.includes(query));
    });
  }, [reports, filter, search]);

  const handleClaimReport = async (reportId: string) => {
    try {
      setUpdatingReportId(reportId);
      await updateStatus(reportId, "in_progress");
      await refetch();
      toast.success("Signalement pris en charge");
    } catch (error) {
      if (getErrorCode(error) === "ALREADY_CLAIMED") {
        toast.error("Ce signalement a déjà été pris en charge par un autre admin");
        await refetch();
      } else {
        toast.error(getErrorMessage(error, "Impossible de prendre en charge le signalement"));
      }
    } finally {
      setUpdatingReportId(null);
    }
  };

  const handleResolveReport = async (reportId: string) => {
    try {
      setUpdatingReportId(reportId);
      await updateStatus(reportId, "resolved");
      await refetch();
      toast.success("Signalement marqué comme résolu");
    } catch (error) {
      toast.error(getErrorMessage(error, "Impossible de résoudre le signalement"));
    } finally {
      setUpdatingReportId(null);
    }
  };

  const cardProps = (report: Report) => ({
    id: report.id,
    title: report.title,
    description: report.description,
    category: report.category,
    status: report.status,
    city: report.city,
    createdAt: report.createdAt,
    imageUrl: report.imageUrl,
    detailLink: `/municipal/signalements/${report.id}`,
    statusLabelMap,
    getStatusBadgeClass,
    rejectionReason: report.rejectionReason,
  });

  const summaryCards = [
    { label: "Total", value: stats.total, count: stats.total, caption: "Dans votre zone", icon: MapPinned, tone: "primary" as Tone, filter: "all" as StatusFilter },
    { label: "À traiter", value: stats.confirmed, count: stats.confirmed, caption: "Action requise", icon: ClipboardList, tone: "warning" as Tone, filter: "confirmed" as StatusFilter },
    { label: "En cours", value: stats.inProgress, count: stats.inProgress, caption: "Suivi actif", icon: Wrench, tone: "info" as Tone, filter: "in_progress" as StatusFilter },
    { label: "Résolus", value: stats.resolved, count: stats.resolved, caption: "Traitement terminé", icon: CheckCircle2, tone: "success" as Tone, filter: "resolved" as StatusFilter },
    { label: "Contestés", value: stats.rejected, count: stats.rejected, caption: "Retour citoyen", icon: AlertTriangle, tone: "destructive" as Tone, filter: "rejected" as StatusFilter },
  ];

  return (
    <div className="space-y-10">
      <ScrollReveal>
        <section className="relative overflow-hidden rounded-[28px] border border-border/60 bg-card/70 p-6 shadow-[0_14px_45px_rgba(15,23,42,0.06)] backdrop-blur-md dark:border-white/10 dark:bg-white/[0.04] md:p-8">
          <div className="absolute -right-16 -top-16 h-52 w-52 rounded-full bg-primary/15 blur-3xl" aria-hidden="true" />
          <div className="absolute -bottom-24 -left-10 h-44 w-44 rounded-full bg-info/10 blur-3xl" aria-hidden="true" />
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
                <MapPinned className="h-3.5 w-3.5" aria-hidden="true" />
                Ma zone de compétence
              </span>
              <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight md:text-4xl">
                Signalements de ma <span className="text-gradient">zone</span>
              </h1>
              <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
                Suivez, prenez en charge et résolvez les signalements remontés dans votre commune.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-background/60 px-3 py-1.5 text-xs font-medium text-muted-foreground dark:border-white/10 dark:bg-white/[0.04]">
                  <Building2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  {user?.city || "Votre commune"}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary">
                  <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
                  {stats.total} signalement{stats.total !== 1 ? "s" : ""} suivi{stats.total !== 1 ? "s" : ""}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-warning/20 bg-warning/10 px-3 py-1.5 text-xs font-medium text-warning">
                  <Loader2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {stats.confirmed} à traiter
                </span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button className="rounded-full" onClick={() => navigate("/municipal/signalements")}>
                Tous les signalements
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button variant="outline" className="rounded-full" onClick={() => void refetch()} disabled={loading}>
                <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} aria-hidden="true" />
                Actualiser
              </Button>
            </div>
          </div>
        </section>
      </ScrollReveal>

      <section aria-label="Statistiques de la zone">
        <StaggerContainer className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5" staggerDelay={0.06}>
          {summaryCards.map((card, index) => (
            <StaggerItem key={card.label}>
              <ZoneStatCard
                {...card}
                index={index}
                active={filter === card.filter}
                onClick={() => setFilter(card.filter)}
              />
            </StaggerItem>
          ))}
        </StaggerContainer>
      </section>

      <section aria-label="File de traitement">
        <ScrollReveal>
          <div className="cf-card p-5 md:p-6">
            <SectionHeading
              title="File de traitement"
              subtitle={`${filteredReports.length} signalement${filteredReports.length !== 1 ? "s" : ""} affiché${filteredReports.length !== 1 ? "s" : ""}`}
              action={
                <div className="relative w-full sm:w-64">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                  <Input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Rechercher dans ma zone..."
                    aria-label="Rechercher un signalement dans ma zone"
                    className="h-10 rounded-full border-border/60 bg-background/60 pl-9 text-xs dark:border-white/10"
                  />
                </div>
              }
            />
            <div className="flex flex-wrap gap-2">
              {summaryCards.map((card) => (
                <Button
                  key={card.filter}
                  type="button"
                  size="sm"
                  variant={filter === card.filter ? "default" : "outline"}
                  onClick={() => setFilter(card.filter)}
                  className="rounded-full"
                >
                  {card.label} ({card.count})
                </Button>
              ))}
            </div>
          </div>
        </ScrollReveal>

        {loading ? (
          <div className="cf-card mt-6 flex flex-col items-center justify-center gap-3 py-20 text-sm text-muted-foreground">
            <Loader2 className="h-7 w-7 animate-spin text-primary" aria-hidden="true" />
            Chargement des signalements de votre zone...
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="cf-card mt-6 flex flex-col items-center justify-center gap-3 py-20 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <MapPinned className="h-7 w-7" aria-hidden="true" />
            </span>
            <p className="font-semibold">Aucun signalement à afficher</p>
            <p className="max-w-sm text-sm text-muted-foreground">
              {search || filter !== "all"
                ? "Essayez un autre filtre ou une autre recherche."
                : "Les nouveaux signalements de votre commune apparaîtront ici."}
            </p>
            {(search || filter !== "all") && (
              <Button
                variant="outline"
                className="mt-2 rounded-full"
                onClick={() => { setSearch(""); setFilter("all"); }}
              >
                Réinitialiser les filtres
              </Button>
            )}
          </div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {filteredReports.map((report) => {
              const isMine = String(report.claimedBy) === String(user?.id);
              const handledByOther = report.status === "in_progress" && Boolean(report.claimedBy) && !isMine;

              return (
                <ScrollReveal key={report.id}>
                  <SignalementCard
                    {...cardProps(report)}
                    claimedByOther={handledByOther}
                    showAction={
                      (report.status === "confirmed") ||
                      (report.status === "in_progress" && isMine)
                    }
                    actionLabel={report.status === "confirmed" ? "Prendre en charge" : "Marquer résolu"}
                    actionStatus={report.status === "confirmed" ? "in_progress" : "resolved"}
                    onAction={() =>
                      report.status === "confirmed"
                        ? void handleClaimReport(report.id)
                        : void handleResolveReport(report.id)
                    }
                    isLoading={updatingReportId === report.id}
                  />
                </ScrollReveal>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
