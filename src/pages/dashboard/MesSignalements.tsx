import { useCallback, useEffect, useState } from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  Loader2,
  MapPin,
  Plus,
  RefreshCw,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { StatusBadge } from "@/components/reports/StatusBadge";
import { CategoryIcon } from "@/components/design/CategoryIcon";
import { ReportImage } from "@/components/design/ReportImage";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";
import { api } from "@/integrations/api/client";
import { CATEGORY_LABELS, type Report, type ReportCategory } from "@/types/report";

type FilterKey = "all" | "confirmed" | "resolved" | "in_progress";

function formatReportDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date invalide";
  return format(date, "dd MMM yyyy", { locale: fr });
}

function SummaryCard({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: number }) {
  return (
    <div className="cf-card relative overflow-hidden rounded-[22px] p-5">
      <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-primary/10 blur-2xl" aria-hidden="true" />
      <div className="relative flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-muted-foreground">{label}</p>
          <p className="mt-2 text-3xl font-extrabold tracking-tight">{value}</p>
        </div>
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
    </div>
  );
}

function FilterPill({
  active,
  label,
  count,
  onClick,
}: {
  active: boolean;
  label: string;
  count: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
        active
          ? "border-primary bg-primary text-primary-foreground shadow-[0_8px_24px_rgba(255,104,55,0.25)]"
          : "border-border/70 bg-card/60 text-muted-foreground hover:border-primary/30 hover:text-primary"
      }`}
    >
      {label} <span className={active ? "text-primary-foreground/80" : "text-primary"}>{count}</span>
    </button>
  );
}

interface MesSignalementsProps {
  showLayout?: boolean;
}

export default function MesSignalements({ showLayout = true }: MesSignalementsProps) {
  const { user, token } = useCitizenAuth();
  const navigate = useNavigate();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterKey>("all");

  const loadMyReports = useCallback(
    async (notify = false) => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const userReports = await api.getMyReports(token);
        const cleanReports = userReports.filter(
          (report) => report.title?.trim() && report.description?.trim() && report.city?.trim(),
        );
        setReports(cleanReports);
        if (notify) toast.success("Signalements actualisés");
      } catch {
        toast.error("Erreur lors du chargement");
      } finally {
        setLoading(false);
      }
    },
    [token],
  );

  useEffect(() => {
    void loadMyReports();
  }, [loadMyReports]);

  const inProgressReports = reports.filter(
    (report) => report.status === "reported" || report.status === "pending" || report.status === "in_progress",
  );
  const confirmedReports = reports.filter((report) => report.status === "confirmed");
  const resolvedReports = reports.filter((report) => report.status === "resolved");

  const filteredReports =
    filter === "all"
      ? reports
      : filter === "in_progress"
        ? inProgressReports
        : filter === "confirmed"
          ? confirmedReports
          : resolvedReports;

  const recentValidations = reports
    .filter((report) => report.status === "confirmed" || report.status === "resolved")
    .slice(0, 3);

  const content = (
    <div className={`${showLayout ? "container mx-auto px-4" : ""} space-y-8 py-6 md:py-10`}>
      <ScrollReveal>
        <section className="relative overflow-hidden rounded-[28px] border border-border/60 bg-card/70 p-6 shadow-[0_18px_55px_rgba(15,23,42,0.07)] backdrop-blur-md dark:border-white/10 dark:bg-white/[0.04] md:p-8">
          <div className="absolute -right-16 -top-16 h-52 w-52 rounded-full bg-primary/10 blur-3xl" aria-hidden="true" />
          <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Espace citoyen</p>
              <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight md:text-4xl">
                Mes signalements
              </h1>
              <p className="mt-2 max-w-xl text-sm text-muted-foreground">
                Bonjour {user?.full_name?.split(" ")[0] ?? "citoyen"}, retrouvez ici tous vos signalements et suivez
                leur évolution.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                className="gap-2 rounded-full"
                onClick={() => void loadMyReports(true)}
                disabled={loading}
              >
                <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
                Actualiser
              </Button>
              <Button className="gap-2 rounded-full" onClick={() => navigate("/signaler")}>
                <Plus className="h-4 w-4" />
                Nouveau signalement
              </Button>
            </div>
          </div>
        </section>
      </ScrollReveal>

      <ScrollReveal delay={0.08}>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard icon={TrendingUp} label="Total" value={reports.length} />
          <SummaryCard icon={CheckCircle2} label="Validés" value={confirmedReports.length} />
          <SummaryCard icon={CheckCircle2} label="Résolus" value={resolvedReports.length} />
          <SummaryCard icon={Clock} label="En cours" value={inProgressReports.length} />
        </div>
      </ScrollReveal>

      {recentValidations.length > 0 && (
        <ScrollReveal delay={0.12}>
          <div className="flex items-start gap-3 rounded-[22px] border border-success/25 bg-success/10 p-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-success/15 text-success">
              <Bell className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-success">Nouveautés</h2>
              <p className="mt-1 text-sm text-success/90">
                {recentValidations.length} de vos signalements ont été traités récemment.
              </p>
            </div>
          </div>
        </ScrollReveal>
      )}

      <ScrollReveal delay={0.16}>
        <div className="flex flex-wrap gap-2">
          <FilterPill active={filter === "all"} label="Tous" count={reports.length} onClick={() => setFilter("all")} />
          <FilterPill
            active={filter === "confirmed"}
            label="Validés"
            count={confirmedReports.length}
            onClick={() => setFilter("confirmed")}
          />
          <FilterPill
            active={filter === "in_progress"}
            label="En cours"
            count={inProgressReports.length}
            onClick={() => setFilter("in_progress")}
          />
          <FilterPill
            active={filter === "resolved"}
            label="Résolus"
            count={resolvedReports.length}
            onClick={() => setFilter("resolved")}
          />
        </div>
      </ScrollReveal>

      {loading ? (
        <div className="flex items-center justify-center rounded-[24px] border border-border/60 bg-card/60 py-20 backdrop-blur-md">
          <Loader2 className="h-8 w-8 animate-spin text-primary" aria-label="Chargement des signalements" />
          <span className="ml-3 text-sm text-muted-foreground">Chargement des signalements...</span>
        </div>
      ) : filteredReports.length === 0 ? (
        <ScrollReveal delay={0.1}>
          <div className="cf-card flex flex-col items-center justify-center rounded-[24px] px-6 py-20 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-primary/10 text-primary">
              <FileText className="h-8 w-8" aria-hidden="true" />
            </span>
            <h2 className="mt-5 font-display text-xl font-bold">
              {filter === "all"
                ? "Aucun signalement pour le moment"
                : `Aucun signalement ${filter === "confirmed" ? "validé" : filter === "resolved" ? "résolu" : "en cours"}`}
            </h2>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              {filter === "all"
                ? "Vos signalements en attente sont en cours de traitement par l'administration."
                : "Aucun signalement ne correspond à ce filtre pour le moment."}
            </p>
            {filter !== "all" ? (
              <Button className="mt-6 gap-2 rounded-full" onClick={() => setFilter("all")}>
                Voir tous les signalements
              </Button>
            ) : (
              <Button className="mt-6 gap-2 rounded-full" onClick={() => navigate("/signaler")}>
                <Plus className="h-4 w-4" />
                Faire un signalement
              </Button>
            )}
          </div>
        </ScrollReveal>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {filteredReports.map((report, index) => (
            <ScrollReveal key={report.id} delay={index * 0.05}>
              <button
                type="button"
                onClick={() => navigate(`/mes-signalements/${report.id}`)}
                className="group flex h-full w-full flex-col overflow-hidden rounded-[24px] border border-border/60 bg-card/70 text-left shadow-[0_14px_45px_rgba(15,23,42,0.07)] backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_60px_rgba(15,23,42,0.12)] dark:border-white/10 dark:bg-white/[0.04]"
              >
                <div className="relative overflow-hidden">
                  <ReportImage
                    src={report.imageUrl}
                    alt={report.title}
                    className="h-48 w-full transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-card/90 to-transparent" aria-hidden="true" />
                  <div className="absolute left-3 top-3">
                    <StatusBadge status={report.status} className="shadow-sm backdrop-blur-md" />
                  </div>
                  <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-card/80 px-3 py-1 text-xs font-semibold text-primary backdrop-blur-md">
                    <CategoryIcon category={report.category as ReportCategory} className="h-3.5 w-3.5" />
                    {CATEGORY_LABELS[report.category as ReportCategory] ?? report.category}
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="line-clamp-1 text-lg font-bold group-hover:text-primary">{report.title || "Sans titre"}</h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                    {report.description || "Aucune description"}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      {report.city || "Ville inconnue"}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      {formatReportDate(report.createdAt)}
                    </span>
                  </div>
                  <div className="mt-auto flex items-center justify-between border-t border-border/70 pt-4">
                    <span className="text-xs font-semibold text-primary">Voir le détail</span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                      <ChevronRight className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              </button>
            </ScrollReveal>
          ))}
        </div>
      )}
    </div>
  );

  if (!showLayout) return content;

  return <Layout>{content}</Layout>;
}
