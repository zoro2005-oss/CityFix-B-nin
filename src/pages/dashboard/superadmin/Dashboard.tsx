import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useReports } from "@/hooks/useReports";
import { CATEGORY_ICONS, STATUS_LABELS } from "@/types/report";
import { FileText, Users, CheckCircle, Clock, AlertCircle, TrendingUp } from "lucide-react";

export default function DashboardSuperAdmin() {
  const { data: reports = [] } = useReports();

  // Stats globales
  const totalReports = reports.length;
  const pendingReports = reports.filter(r => r.status === 'pending').length;
  const inProgressReports = reports.filter(r => r.status === 'in_progress').length;
  const resolvedReports = reports.filter(r => r.status === 'resolved').length;

  return (
    <div className="space-y-6">
      <ScrollReveal>
        <div>
          <h2 className="text-3xl font-display font-bold tracking-tight">Vue d'ensemble</h2>
          <p className="text-muted-foreground mt-1">
            Statistiques globales de la plateforme CityFix Bénin
          </p>
        </div>
      </ScrollReveal>

      {/* Stats globales */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <ScrollReveal>
          <Card>
            <CardContent className="flex items-center gap-4 p-5">
              <div className="rounded-xl bg-primary/10 p-3">
                <AlertCircle className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="font-display text-2xl font-bold">{totalReports}</p>
                <p className="text-sm text-muted-foreground">Total signalements</p>
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>

        <ScrollReveal delay={0.1}>
          <Card>
            <CardContent className="flex items-center gap-4 p-5">
              <div className="rounded-xl bg-yellow-100 p-3">
                <Clock className="h-6 w-6 text-yellow-600" />
              </div>
              <div>
                <p className="font-display text-2xl font-bold">{pendingReports}</p>
                <p className="text-sm text-muted-foreground">En attente</p>
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>

        <ScrollReveal delay={0.2}>
          <Card>
            <CardContent className="flex items-center gap-4 p-5">
              <div className="rounded-xl bg-blue-100 p-3">
                <CheckCircle className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="font-display text-2xl font-bold">{inProgressReports}</p>
                <p className="text-sm text-muted-foreground">En cours</p>
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>

        <ScrollReveal delay={0.3}>
          <Card>
            <CardContent className="flex items-center gap-4 p-5">
              <div className="rounded-xl bg-green-100 p-3">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="font-display text-2xl font-bold">{resolvedReports}</p>
                <p className="text-sm text-muted-foreground">Résolus</p>
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>
      </div>

      {/* Activité récente */}
      <ScrollReveal delay={0.4}>
        <Card>
          <CardHeader>
            <CardTitle>Activité récente</CardTitle>
          </CardHeader>
          <CardContent>
            {reports.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">Aucune activité sur la plateforme</p>
            ) : (
              <div className="space-y-4">
                {reports.slice(0, 5).map((report) => (
                  <div key={report.id} className="flex items-start justify-between gap-4 p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="flex h-10 w-10 rounded-lg bg-primary/10 items-center justify-center flex-shrink-0">
                        {CATEGORY_ICONS[report.category as keyof typeof CATEGORY_ICONS]}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium mb-1">{report.title}</h4>
                        <p className="text-sm text-muted-foreground">{report.city}</p>
                      </div>
                    </div>
                    <Badge variant={
                      report.status === 'resolved' ? 'default' :
                      report.status === 'in_progress' ? 'secondary' :
                      'outline'
                    }>
                      {STATUS_LABELS[report.status as keyof typeof STATUS_LABELS]}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </ScrollReveal>
    </div>
  );
}
