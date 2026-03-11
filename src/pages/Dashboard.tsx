import { Layout } from "@/components/layout/Layout";
import { StatsCards } from "@/components/reports/StatsCards";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/reports/StatusBadge";
import { CATEGORY_LABELS, CATEGORY_ICONS, ReportCategory } from "@/types/report";
import { useReports } from "@/hooks/useReports";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Loader2 } from "lucide-react";

export default function Dashboard() {
  const { data: reports = [], isLoading } = useReports();

  const categoryData = Object.entries(
    reports.reduce((acc, r) => {
      acc[r.category] = (acc[r.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([key, value]) => ({
    name: CATEGORY_LABELS[key as ReportCategory],
    icon: CATEGORY_ICONS[key as ReportCategory],
    count: value,
  }));

  const statusCounts = reports.reduce((acc, r) => {
    acc[r.status] = (acc[r.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const statusData = [
    { name: "Signalé", value: statusCounts["reported"] || 0, color: "hsl(38, 92%, 50%)" },
    { name: "En cours", value: statusCounts["in_progress"] || 0, color: "hsl(210, 80%, 50%)" },
    { name: "Résolu", value: statusCounts["resolved"] || 0, color: "hsl(155, 45%, 28%)" },
    { name: "Rejeté", value: statusCounts["rejected"] || 0, color: "hsl(0, 72%, 51%)" },
  ].filter(s => s.value > 0);

  return (
    <Layout>
      <div className="container py-8">
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold">Tableau de bord</h1>
          <p className="text-muted-foreground">Vue d'ensemble de la plateforme CityFix Bénin</p>
        </div>

        <div className="mb-8">
          <StatsCards />
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            <div className="mb-8 grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader><CardTitle className="font-display">Signalements par catégorie</CardTitle></CardHeader>
                <CardContent>
                  {categoryData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={categoryData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis dataKey="name" tick={{ fontSize: 11 }} angle={-20} textAnchor="end" height={60} />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="count" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <p className="text-center text-muted-foreground py-12">Aucune donnée disponible</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader><CardTitle className="font-display">Répartition par statut</CardTitle></CardHeader>
                <CardContent>
                  {statusData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie data={statusData} cx="50%" cy="50%" innerRadius={70} outerRadius={110} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                          {statusData.map((entry, i) => (<Cell key={i} fill={entry.color} />))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <p className="text-center text-muted-foreground py-12">Aucune donnée disponible</p>
                  )}
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader><CardTitle className="font-display">Signalements récents</CardTitle></CardHeader>
              <CardContent>
                {reports.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b text-left text-muted-foreground">
                          <th className="pb-3 font-medium">Problème</th>
                          <th className="pb-3 font-medium">Catégorie</th>
                          <th className="pb-3 font-medium">Ville</th>
                          <th className="pb-3 font-medium">Statut</th>
                          <th className="pb-3 font-medium text-right">Votes</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reports.slice(0, 10).map((r) => (
                          <tr key={r.id} className="border-b last:border-0">
                            <td className="py-3 font-medium">{r.title}</td>
                            <td className="py-3">{CATEGORY_ICONS[r.category]} {CATEGORY_LABELS[r.category]}</td>
                            <td className="py-3">{r.city}</td>
                            <td className="py-3"><StatusBadge status={r.status} /></td>
                            <td className="py-3 text-right font-medium">{r.votes}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-12">Aucun signalement pour le moment</p>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </Layout>
  );
}
