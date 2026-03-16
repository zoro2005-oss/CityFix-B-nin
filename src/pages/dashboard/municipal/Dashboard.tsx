import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useReports } from "@/hooks/useReports";
import { CATEGORY_ICONS, STATUS_LABELS } from "@/types/report";
import { FileText, MapPin, Calendar, CheckCircle, XCircle, Clock } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

interface ZoneReport {
  id: string;
  title: string;
  category: string;
  status: string;
  createdAt: string;
  city: string;
}

export default function DashboardMunicipalAdmin() {
  const { data: reports = [] } = useReports();

  // Stats de la zone
  const zoneReports = reports;
  const pendingCount = zoneReports.filter(r => r.status === 'reported').length;
  const inProgressCount = zoneReports.filter(r => r.status === 'in_progress').length;
  const resolvedCount = zoneReports.filter(r => r.status === 'resolved').length;

  return (
    <div className="space-y-6">
      <ScrollReveal>
        <div>
          <h2 className="text-3xl font-display font-bold tracking-tight">Tableau de bord</h2>
          <p className="text-muted-foreground mt-1">
            Vue d'ensemble de votre zone de compétence
          </p>
        </div>
      </ScrollReveal>

      {/* Stats rapides */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <ScrollReveal>
          <Card>
            <CardContent className="flex items-center gap-4 p-5">
              <div className="rounded-xl bg-primary/10 p-3">
                <FileText className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="font-display text-2xl font-bold">{zoneReports.length}</p>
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
                <p className="font-display text-2xl font-bold">{pendingCount}</p>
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
                <p className="font-display text-2xl font-bold">{inProgressCount}</p>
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
                <p className="font-display text-2xl font-bold">{resolvedCount}</p>
                <p className="text-sm text-muted-foreground">Résolus</p>
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>
      </div>

      {/* Derniers signalements */}
      <ScrollReveal delay={0.4}>
        <Card>
          <CardHeader>
            <CardTitle>Derniers signalements</CardTitle>
          </CardHeader>
          <CardContent>
            {zoneReports.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">Aucun signalement dans votre zone</p>
            ) : (
              <div className="space-y-4">
                {zoneReports.slice(0, 5).map((report) => (
                  <div key={report.id} className="flex items-start justify-between gap-4 p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="flex h-10 w-10 rounded-lg bg-primary/10 items-center justify-center flex-shrink-0">
                        {CATEGORY_ICONS[report.category as keyof typeof CATEGORY_ICONS]}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium mb-1">{report.title}</h4>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {report.city}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {report.createdAt ? format(new Date(report.createdAt), 'dd MMM yyyy', { locale: fr }) : 'Date inconnue'}
                          </span>
                        </div>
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
