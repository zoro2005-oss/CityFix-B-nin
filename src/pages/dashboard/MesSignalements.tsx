import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useReportsBackend } from "@/hooks/useReportsBackend";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";
import { CATEGORY_LABELS, CATEGORY_ICONS, STATUS_LABELS } from "@/types/report";
import { FileText, MapPin, Calendar, ChevronRight, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { useNavigate } from "react-router-dom";

export default function MesSignalements() {
  const { reports, loading } = useReportsBackend();
  const { user } = useCitizenAuth();
  const navigate = useNavigate();

  // Filtrer uniquement les signalements de l'utilisateur connecté
  const userReports = (reports || []).filter(report => (report as any).user_id === user?.id);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-3 text-muted-foreground">Chargement des signalements...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ScrollReveal>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-display font-bold tracking-tight">Mes Signalements</h2>
            <p className="text-muted-foreground mt-1">
              Consultez et suivez tous vos signalements
            </p>
          </div>
          <Badge variant="secondary" className="text-lg px-4 py-2">
            {userReports.length} signalement{userReports.length > 1 ? 's' : ''}
          </Badge>
        </div>
      </ScrollReveal>

      {userReports.length === 0 ? (
        <ScrollReveal delay={0.1}>
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16 text-center">
              <FileText className="h-16 w-16 text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold mb-2">Aucun signalement</h3>
              <p className="text-muted-foreground mb-4 max-w-md">
                Vous n'avez pas encore effectué de signalements. Commencez dès maintenant à signaler des problèmes dans votre ville.
              </p>
            </CardContent>
          </Card>
        </ScrollReveal>
      ) : (
        <div className="grid gap-4">
          {userReports.map((report, index) => (
            <ScrollReveal key={report.id} delay={index * 0.05}>
              <Card 
                className="hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => navigate(`/mes-signalements/${report.id}`)}
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="flex h-12 w-12 rounded-lg bg-primary/10 items-center justify-center flex-shrink-0">
                        {CATEGORY_ICONS[report.category as keyof typeof CATEGORY_ICONS]}
                      </div>
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-lg">{report.title}</h3>
                          <Badge variant={
                            report.status === 'resolved' ? 'default' :
                            report.status === 'in_progress' ? 'secondary' :
                            'outline'
                          }>
                            {STATUS_LABELS[report.status as keyof typeof STATUS_LABELS]}
                          </Badge>
                        </div>
                        <p className="text-muted-foreground line-clamp-2">
                          {report.description}
                        </p>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {report.city}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {format(new Date(report.createdAt), 'dd MMMM yyyy', { locale: fr })}
                          </span>
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                  </div>
                </CardContent>
              </Card>
            </ScrollReveal>
          ))}
        </div>
      )}
    </div>
  );
}
