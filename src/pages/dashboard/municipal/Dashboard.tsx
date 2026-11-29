import { useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from "recharts";
import {
  AlertTriangle, ArrowRight, Building2, CheckCircle2, ClipboardList,
  FileText, Loader2, MapPin, MapPinned, Wrench, type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SectionHeading } from "@/components/design/SectionHeading";
import { SignalementCard } from "@/components/dashboard/SignalementCard";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/animations/ScrollReveal";
import { useMunicipalReports } from "@/hooks/useMunicipalReports";
import { useMunicipalAuth } from "@/hooks/useMunicipalAuth";
import { CATEGORY_LABELS, type Report, type ReportCategory } from "@/types/report";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type Tone = "primary" | "warning" | "info" | "success" | "destructive";

interface TonePalette {
  icon: string;
  chip: string;
  orb: string;
  text: string;
  bar: string;
  barSoft: string;
  barHover: string;
}

const tones: Record<Tone, TonePalette> = {
  primary: {
    icon: "bg-primary/10 text-primary",
    chip: "border-primary/25 bg-primary/10 text-primary",
    orb: "bg-primary/10",
    text: "text-primary",
    bar: "bg-primary",
    barSoft: "bg-primary/25",
    barHover: "group-hover:bg-primary/50",
  },
  warning: {
    icon: "bg-warning/10 text-warning",
    chip: "border-warning/25 bg-warning/10 text-warning",
    orb: "bg-warning/10",
    text: "text-warning",
    bar: "bg-warning",
    barSoft: "bg-warning/25",
    barHover: "group-hover:bg-warning/50",
  },
  info: {
    icon: "bg-info/10 text-info",
    chip: "border-info/25 bg-info/10 text-info",
    orb: "bg-info/10",
    text: "text-info",
    bar: "bg-info",
    barSoft: "bg-info/25",
    barHover: "group-hover:bg-info/50",
  },
  success: {
    icon: "bg-success/10 text-success",
    chip: "border-success/25 bg-success/10 text-success",
    orb: "bg-success/10",
    text: "text-success",
    bar: "bg-success",
    barSoft: "bg-success/25",
    barHover: "group-hover:bg-success/50",
  },
  destructive: {
    icon: "bg-destructive/10 text-destructive",
    chip: "border-destructive/25 bg-destructive/10 text-destructive",
    orb: "bg-destructive/10",
    text: "text-destructive",
    bar: "bg-destructive",
    barSoft: "bg-destructive/25",
    barHover: "group-hover:bg-destructive/50",
  },
};

function lastSevenDays(reports: Report[], predicate: (report: Report) => boolean) {
  const today = new Date();
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(today);
    day.setDate(today.getDate() - (6 - index));
    return reports.filter((report) => {
      const created = new Date(report.createdAt);
      return (
        predicate(report) &&
        created.getFullYear() === day.getFullYear() &&
        created.getMonth() === day.getMonth() &&
        created.getDate() === day.getDate()
      );
    }).length;
  });
}

interface MunicipalStatCardProps {
  label: string;
  value: number;
  icon: LucideIcon;
  caption: string;
  data: number[];
  tone: Tone;
  index: number;
}

function MunicipalStatCard({ label, value, icon: Icon, caption, data, tone, index }: MunicipalStatCardProps) {
  const palette = tones[tone];
  const max = Math.max(1, ...data);

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      className="group relative h-full overflow-hidden rounded-[22px] border border-border/60 bg-card p-6 shadow-[0_14px_45px_rgba(15,23,42,0.08)] dark:border-white/10 dark:bg-white/[0.04]"
    >
      <div className={cn("absolute -right-10 -top-10 h-32 w-32 rounded-full blur-2xl transition-transform duration-500 group-hover:scale-125", palette.orb)} aria-hidden="true" />
      <div className="relative flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-muted-foreground">{label}</p>
          <p className="mt-2 text-4xl font-extrabold tracking-tight">{value.toLocaleString("fr-FR")}</p>
          <p className={cn("mt-2 text-xs font-semibold", palette.text)}>{caption}</p>
        </div>
        <span className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl", palette.icon)}>
          <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
      </div>
      <div className="relative mt-6 flex h-10 items-end gap-1.5" aria-hidden="true">
        {data.map((point, day) => (
          <span
            key={day}
            className={cn(
              "flex-1 rounded-t-full transition-colors",
              day === data.length - 1 ? palette.bar : `${palette.barSoft} ${palette.barHover}`,
            )}
            style={{ height: `${Math.max(14, (point / max) * 100)}%` }}
          />
        ))}
      </div>
      <p className="relative mt-2 text-[11px] font-medium text-muted-foreground">7 derniers jours</p>
    </motion.article>
  );
}

interface WorkflowSectionProps {
  title: string;
  subtitle: string;
  count: number;
  icon: LucideIcon;
  tone: Tone;
  reports: Report[];
  loading?: boolean;
  emptyText: string;
  renderCard: (report: Report) => ReactNode;
}

function WorkflowSection({
  title, subtitle, count, icon: Icon, tone, reports, loading = false, emptyText, renderCard,
}: WorkflowSectionProps) {
  const palette = tones[tone];

  return (
    <ScrollReveal>
      <section>
        <SectionHeading
          title={title}
          subtitle={subtitle}
          action={
            <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold shadow-sm", palette.chip)}>
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {count}
            </span>
          }
        />
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 2xl:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="cf-card h-64 animate-pulse bg-muted/40" />
            ))}
          </div>
        ) : reports.length === 0 ? (
          <div className="cf-card flex flex-col items-center justify-center gap-3 p-12 text-center">
            <span className={cn("flex h-14 w-14 items-center justify-center rounded-2xl", palette.icon)}>
              <Icon className="h-7 w-7" aria-hidden="true" />
            </span>
            <p className="text-sm text-muted-foreground">{emptyText}</p>
          </div>
        ) : (
          <StaggerContainer className="grid gap-5 sm:grid-cols-2 2xl:grid-cols-3" staggerDelay={0.08}>
            {reports.map((report) => (
              <StaggerItem key={report.id}>{renderCard(report)}</StaggerItem>
            ))}
          </StaggerContainer>
        )}
      </section>
    </ScrollReveal>
  );
}

function DashboardCharts({ reports }: { reports: Report[] }) {
  const categoryData = Object.entries(
    reports.reduce((acc, report) => {
      const label = CATEGORY_LABELS[report.category as ReportCategory] ?? report.category;
      acc[label] = (acc[label] || 0) + 1;
      return acc;
    }, {} as Record<string, number>),
  ).map(([name, count]) => ({ name, count }));

  const counts = reports.reduce<Record<string, number>>((acc, report) => {
    acc[report.status] = (acc[report.status] || 0) + 1;
    return acc;
  }, {});

  const statusData = [
    { name: "À traiter", value: counts.confirmed || 0, color: "hsl(var(--warning))" },
    { name: "En cours", value: counts.in_progress || 0, color: "hsl(var(--info))" },
    { name: "Résolus", value: counts.resolved || 0, color: "hsl(var(--success))" },
    { name: "Contestés", value: counts.rejected || 0, color: "hsl(var(--destructive))" },
  ].filter((entry) => entry.value > 0);

  return (
    <StaggerContainer className="grid gap-5 lg:grid-cols-2">
      <StaggerItem>
        <Card className="cf-card h-full">
          <CardHeader><CardTitle>Signalements par catégorie</CardTitle></CardHeader>
          <CardContent>
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={categoryData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} angle={-20} textAnchor="end" height={60} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="py-20 text-center text-sm text-muted-foreground">Aucune donnée disponible</p>
            )}
          </CardContent>
        </Card>
      </StaggerItem>

      <StaggerItem>
        <Card className="cf-card h-full">
          <CardHeader><CardTitle>Répartition par statut</CardTitle></CardHeader>
          <CardContent>
            {statusData.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={100}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {statusData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="py-20 text-center text-sm text-muted-foreground">Aucune donnée disponible</p>
            )}
          </CardContent>
        </Card>
      </StaggerItem>
    </StaggerContainer>
  );
}

export default function DashboardMunicipalAdmin() {
  const { reports: zoneReports, loading, updateStatus } = useMunicipalReports();
  const { municipal: user } = useMunicipalAuth();
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const navigate = useNavigate();

  const statusLabelMap: Record<string, string> = {
    reported: "Signalé",
    pending: "En attente",
    in_progress: "En cours",
    confirmed: "Confirmé",
    resolved: "Résolu",
    rejected: "Rejeté",
  };

  const getStatusBadgeClass = (status: string) => {
    const baseClass = "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold shadow-sm transition-all";
    const statusClasses: Record<string, string> = {
      reported: "border-border bg-muted text-muted-foreground",
      pending: "border-warning/25 bg-warning/10 text-warning",
      in_progress: "border-info/25 bg-info/10 text-info",
      confirmed: "border-success/25 bg-success/10 text-success",
      resolved: "border-success/25 bg-success/10 text-success",
      rejected: "border-destructive/25 bg-destructive/10 text-destructive",
    };
    return `${baseClass} ${statusClasses[status] || statusClasses.reported}`;
  };

  const confirmedCount = zoneReports.filter((report) => report.status === "confirmed").length;
  const inProgressCount = zoneReports.filter((report) => report.status === "in_progress").length;
  const resolvedCount = zoneReports.filter((report) => report.status === "resolved").length;
  const rejectedCount = zoneReports.filter((report) => report.status === "rejected").length;

  const reportsToHandle = zoneReports.filter((report) => report.status === "confirmed");
  const reportsInProgress = zoneReports.filter((report) => report.status === "in_progress");
  const reportsResolved = zoneReports.filter((report) => report.status === "resolved");
  const reportsRejected = zoneReports.filter((report) => report.status === "rejected");

  const share = (value: number) =>
    zoneReports.length > 0 ? `${Math.round((value / zoneReports.length) * 100)}% du total` : "0% du total";

  const stats: Array<Omit<MunicipalStatCardProps, "index">> = [
    {
      label: "Signalements",
      value: zoneReports.length,
      icon: FileText,
      caption: "100% du total",
      data: lastSevenDays(zoneReports, () => true),
      tone: "primary",
    },
    {
      label: "À traiter",
      value: confirmedCount,
      icon: ClipboardList,
      caption: share(confirmedCount),
      data: lastSevenDays(zoneReports, (report) => report.status === "confirmed"),
      tone: "warning",
    },
    {
      label: "En cours",
      value: inProgressCount,
      icon: Wrench,
      caption: share(inProgressCount),
      data: lastSevenDays(zoneReports, (report) => report.status === "in_progress"),
      tone: "info",
    },
    {
      label: "Résolus",
      value: resolvedCount,
      icon: CheckCircle2,
      caption: share(resolvedCount),
      data: lastSevenDays(zoneReports, (report) => report.status === "resolved"),
      tone: "success",
    },
    {
      label: "Contestés",
      value: rejectedCount,
      icon: AlertTriangle,
      caption: share(rejectedCount),
      data: lastSevenDays(zoneReports, (report) => report.status === "rejected"),
      tone: "destructive",
    },
  ];

  const handleResolve = async (reportId: string) => {
    if (!user) return;
    try {
      setUpdatingId(reportId);
      await updateStatus(reportId, "resolved");
      toast.success("✅ Signalement marqué comme résolu");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erreur lors de la mise à jour");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleInProgress = async (reportId: string) => {
    if (!user) return;
    try {
      setUpdatingId(reportId);
      await updateStatus(reportId, "in_progress");
      toast.success("🔧 Signalement marqué comme en cours");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erreur lors de la mise à jour");
    } finally {
      setUpdatingId(null);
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
  });

  const firstName = user?.full_name?.split(" ")[0] ?? "admin";
  const city = user?.city ?? "votre commune";

  return (
    <div className="space-y-10">
      <ScrollReveal>
        <section className="relative overflow-hidden rounded-[28px] border border-border/60 bg-card/70 p-6 shadow-[0_14px_45px_rgba(15,23,42,0.06)] backdrop-blur-md dark:border-white/10 dark:bg-white/[0.04] md:p-8">
          <div className="absolute -right-16 -top-16 h-52 w-52 rounded-full bg-primary/15 blur-3xl" aria-hidden="true" />
          <div className="absolute -bottom-24 -left-10 h-44 w-44 rounded-full bg-info/10 blur-3xl" aria-hidden="true" />
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
                <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                Espace municipal
              </span>
              <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight md:text-4xl">
                Bonjour, <span className="text-gradient">{firstName}</span>
              </h1>
              <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
                Voici l’activité et l’état d’avancement des signalements de {city}.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-background/60 px-3 py-1.5 text-xs font-medium text-muted-foreground dark:border-white/10 dark:bg-white/[0.04]">
                  <MapPin className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  {city}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary">
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  {zoneReports.length} signalement{zoneReports.length !== 1 ? "s" : ""} suivi{zoneReports.length !== 1 ? "s" : ""}
                </span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button className="rounded-full" onClick={() => navigate("/municipal/zone")}>
                <MapPinned className="h-4 w-4" aria-hidden="true" />
                Ma zone
              </Button>
              <Button variant="outline" className="rounded-full" onClick={() => navigate("/municipal/signalements")}>
                Tous les signalements
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </section>
      </ScrollReveal>

      <section aria-label="Statistiques de la zone">
        <StaggerContainer className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {stats.map((stat, index) => (
            <StaggerItem key={stat.label}>
              <MunicipalStatCard {...stat} index={index} />
            </StaggerItem>
          ))}
        </StaggerContainer>
      </section>

      {!loading && <DashboardCharts reports={zoneReports} />}

      <div className="space-y-10">
        <WorkflowSection
          title="Signalements à traiter"
          subtitle={`${confirmedCount} signalement${confirmedCount !== 1 ? "s" : ""} validé${confirmedCount !== 1 ? "s" : ""} par le SuperAdmin`}
          count={confirmedCount}
          icon={ClipboardList}
          tone="warning"
          reports={reportsToHandle}
          loading={loading}
          emptyText="Aucun signalement à traiter pour le moment"
          renderCard={(report) => (
            <SignalementCard
              {...cardProps(report)}
              actionLabel="Prendre en charge"
              actionStatus="in_progress"
              onAction={() => handleInProgress(report.id)}
              isLoading={updatingId === report.id}
              showAction
            />
          )}
        />

        <WorkflowSection
          title="En cours de traitement"
          subtitle={`${inProgressCount} signalement${inProgressCount !== 1 ? "s" : ""} en cours de résolution`}
          count={inProgressCount}
          icon={Wrench}
          tone="info"
          reports={reportsInProgress}
          loading={loading}
          emptyText="Aucun signalement en cours"
          renderCard={(report) => (
            <SignalementCard
              {...cardProps(report)}
              actionLabel="Marquer résolu"
              actionStatus="resolved"
              onAction={() => handleResolve(report.id)}
              isLoading={updatingId === report.id}
              showAction={String(report.claimedBy) === String(user?.id)}
              claimedByOther={report.claimedBy != null && String(report.claimedBy) !== String(user?.id)}
            />
          )}
        />

        <WorkflowSection
          title="Résolus"
          subtitle={`${resolvedCount} signalement${resolvedCount !== 1 ? "s" : ""} résolu${resolvedCount !== 1 ? "s" : ""}`}
          count={resolvedCount}
          icon={CheckCircle2}
          tone="success"
          reports={reportsResolved}
          loading={loading}
          emptyText="Aucun signalement résolu pour le moment"
          renderCard={(report) => <SignalementCard {...cardProps(report)} showAction={false} />}
        />

        {reportsRejected.length > 0 && (
          <WorkflowSection
            title="Contestés par les citoyens"
            subtitle="Le citoyen indique que le problème n’est pas résolu"
            count={rejectedCount}
            icon={AlertTriangle}
            tone="destructive"
            reports={reportsRejected}
            emptyText="Aucun signalement contesté"
            renderCard={(report) => (
              <SignalementCard {...cardProps(report)} showAction={false} rejectionReason={report.rejectionReason} />
            )}
          />
        )}
      </div>

      {loading && !zoneReports.length && (
        <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-primary" aria-hidden="true" />
          Chargement des signalements…
        </div>
      )}
    </div>
  );
}
