import { Building2, CheckCircle2, Clock, FileWarning, Loader2 } from "lucide-react";
import { StatCard } from "@/components/design/StatCard";
import { useReportStats, useReports } from "@/hooks/useReports";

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

export function StatsCards() {
  const { data, isLoading } = useReportStats();
  const { data: reports = [] } = useReports();

  const total = data?.totalReports ?? 0;
  const share = (value: number) => (total > 0 ? `${Math.round((value / total) * 100)}% du total` : undefined);
  const resolved = data?.resolvedReports ?? 0;
  const inProgress = data?.inProgressReports ?? 0;
  const cities = data?.cities ?? 0;

  const stats = [
    {
      label: "Signalements",
      value: total,
      icon: FileWarning,
      tone: "orange" as const,
      change: "100% du total",
      sparkline: lastSevenDays(reports, () => true),
    },
    {
      label: "Résolus",
      value: resolved,
      icon: CheckCircle2,
      tone: "orange" as const,
      change: share(resolved),
      sparkline: lastSevenDays(reports, (report) => report.status === "resolved"),
    },
    {
      label: "En cours",
      value: inProgress,
      icon: Clock,
      tone: "orange" as const,
      change: share(inProgress),
      sparkline: lastSevenDays(reports, (report) => report.status === "in_progress"),
    },
    {
      label: "Villes",
      value: cities,
      icon: Building2,
      tone: "orange" as const,
      sparkline: lastSevenDays(reports, (report) => Boolean(report.city)),
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) =>
        isLoading ? (
          <div key={stat.label} className="cf-card flex h-40 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-primary" aria-label="Chargement" />
          </div>
        ) : (
          <StatCard
            key={stat.label}
            label={stat.label}
            value={stat.value.toLocaleString("fr-FR")}
            icon={stat.icon}
            tone={stat.tone}
            change={stat.change}
            sparkline={stat.sparkline}
          />
        ),
      )}
    </div>
  );
}
