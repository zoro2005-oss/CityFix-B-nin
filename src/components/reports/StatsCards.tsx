import { Card, CardContent } from "@/components/ui/card";
import { useReportStats } from "@/hooks/useReports";
import { FileWarning, CheckCircle2, Users, Building2, Loader2 } from "lucide-react";

export function StatsCards() {
  const { data, isLoading } = useReportStats();

  const stats = [
    { label: "Signalements", value: data?.totalReports ?? 0, icon: FileWarning, color: "text-primary" },
    { label: "Résolus", value: data?.resolvedReports ?? 0, icon: CheckCircle2, color: "text-success" },
    { label: "Citoyens actifs", value: data?.activeUsers ?? 0, icon: Users, color: "text-info" },
    { label: "Villes", value: data?.cities ?? 0, icon: Building2, color: "text-accent" },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.label} className="transition-all hover:shadow-md">
          <CardContent className="flex items-center gap-4 p-5">
            <div className={`rounded-xl bg-muted p-3 ${stat.color}`}>
              <stat.icon className="h-6 w-6" />
            </div>
            <div>
              {isLoading ? (
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              ) : (
                <p className="font-display text-2xl font-bold">{stat.value.toLocaleString("fr-FR")}</p>
              )}
              <p className="text-sm text-muted-foreground">{stat.label}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
