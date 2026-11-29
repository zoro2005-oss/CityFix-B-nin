import { Building2, CheckCircle2, Clock, FileWarning, Loader2, type LucideIcon } from "lucide-react";
import { motion } from "framer-motion";
import { useReports } from "@/hooks/useReports";

function lastSevenDays(reports: { createdAt: string; status: string; city: string }[], predicate: (report: { createdAt: string; status: string; city: string }) => boolean) {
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

type HomeStatCardProps = {
  label: string;
  value: number;
  icon: LucideIcon;
  caption?: string;
  data: number[];
  index: number;
};

function HomeStatCard({ label, value, icon: Icon, caption, data, index }: HomeStatCardProps) {
  const max = Math.max(1, ...data);

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      className="group relative overflow-hidden rounded-[22px] border border-primary/10 bg-card p-6 shadow-[0_14px_45px_rgba(15,23,42,0.08)]"
    >
      <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-primary/10 blur-2xl transition-transform duration-500 group-hover:scale-125" aria-hidden="true" />
      <div className="relative flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-muted-foreground">{label}</p>
          <p className="mt-2 text-4xl font-extrabold tracking-tight">{value.toLocaleString("fr-FR")}</p>
          {caption && <p className="mt-2 text-xs font-semibold text-primary">{caption}</p>}
        </div>
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
      </div>
      <div className="relative mt-6 flex h-10 items-end gap-1.5" aria-hidden="true">
        {data.map((point, day) => (
          <span
            key={day}
            className={`flex-1 rounded-t-full transition-colors ${day === data.length - 1 ? "bg-primary" : "bg-primary/25 group-hover:bg-primary/50"}`}
            style={{ height: `${Math.max(14, (point / max) * 100)}%` }}
          />
        ))}
      </div>
      <p className="relative mt-2 text-[11px] font-medium text-muted-foreground">7 derniers jours</p>
    </motion.article>
  );
}

export function StatsCards({ variant = "dashboard" }: { variant?: "home" | "dashboard" }) {
  const { data: reports = [], isLoading } = useReports();

  const total = reports.length;
  const share = (value: number) => (total > 0 ? `${Math.round((value / total) * 100)}% du total` : undefined);
  const resolved = reports.filter((report) => report.status === "resolved").length;
  const inProgress = reports.filter((report) => report.status === "in_progress").length;
  const cities = new Set(reports.map((report) => report.city).filter(Boolean)).size;

  const cards = [
    {
      label: "Signalements",
      value: total,
      icon: FileWarning,
      caption: "100% du total",
      data: lastSevenDays(reports, () => true),
    },
    {
      label: "Résolus",
      value: resolved,
      icon: CheckCircle2,
      caption: share(resolved) ?? "0% du total",
      data: lastSevenDays(reports, (report) => report.status === "resolved"),
    },
    ...(variant === "home"
      ? []
      : [
          {
            label: "En cours",
            value: inProgress,
            icon: Clock,
            caption: share(inProgress) ?? "0% du total",
            data: lastSevenDays(reports, (report) => report.status === "in_progress"),
          },
          {
            label: "Villes",
            value: cities,
            icon: Building2,
            caption: "communes couvertes",
            data: lastSevenDays(reports, (report) => Boolean(report.city)),
          },
        ]),
  ];

  const gridClass = `grid gap-4 sm:grid-cols-2 ${variant === "home" ? "" : "xl:grid-cols-4"}`;

  if (isLoading) {
    return (
      <div className={gridClass}>
        {cards.map((card) => (
          <div key={card.label} className="cf-card flex h-44 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-primary" aria-label="Chargement" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={gridClass}>
      {cards.map((card, index) => (
        <HomeStatCard key={card.label} {...card} index={index} />
      ))}
    </div>
  );
}
