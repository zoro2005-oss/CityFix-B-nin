import { useState, useEffect } from "react";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";
import { api } from "@/integrations/api/client";
import { CATEGORY_LABELS } from "@/types/report";
import { StatCard } from "@/components/design/StatCard";
import { SectionHeading } from "@/components/design/SectionHeading";
import { StatusBadge } from "@/components/reports/StatusBadge";
import { CategoryIcon } from "@/components/design/CategoryIcon";
import { ReportImage } from "@/components/design/ReportImage";
import { FileText, MapPin, Calendar, ChevronRight, Loader2, RefreshCw, CheckCircle2, Clock, TrendingUp, Bell } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { useNavigate } from "react-router-dom";
import type { Report, ReportCategory } from "@/types/report";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { toast } from "sonner";

interface MesSignalementsProps {
  showLayout?: boolean; // Si false, n'affiche pas Header/Footer (pour utilisation dans Dashboard)
}

export default function MesSignalements({ showLayout = true }: MesSignalementsProps) {
  const { user, token } = useCitizenAuth();
  const navigate = useNavigate();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'confirmed' | 'resolved' | 'in_progress'>('all');

  // Charger les signalements de l'utilisateur
  const loadMyReports = async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const userReports = await api.getMyReports(token);
      const cleanReports = userReports.filter(
        (r) =>
          r.title?.trim() &&
          r.description?.trim() &&
          r.city?.trim()
      );
      setReports(cleanReports);
      toast.success('Signalements actualisés');
    } catch {
      toast.error('Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMyReports();
  }, [token]);

  // Filtrer les signalements : afficher tous les statuts
  const filteredReports = filter === 'all' 
    ? reports
    : filter === 'in_progress'
    ? reports.filter(r => 
        r.status === 'reported' || 
        r.status === 'pending' || 
        r.status === 'in_progress'
      )
    : reports.filter(r => r.status === filter);

  // Statistiques
  const stats = {
    total: reports.length,
    confirmed: reports.filter(r => r.status === 'confirmed').length,
    resolved: reports.filter(r => r.status === 'resolved').length,
    inProgress: reports.filter(r => 
      r.status === 'reported' || 
      r.status === 'pending' || 
      r.status === 'in_progress'
    ).length,
    pending: reports.filter(r => r.status === 'pending').length,
    rejected: reports.filter(r => r.status === 'rejected').length,
  };

  // Notifications (signalements récemment validés)
  const recentValidations = reports.filter(r => 
    r.status === 'confirmed' || r.status === 'resolved'
  ).slice(0, 3);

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
    <div className={showLayout ? "min-h-screen flex flex-col bg-gradient-to-br from-background via-muted/20 to-accent/10" : "space-y-6"}>
      {/* HEADER - seulement si showLayout = true */}
      {showLayout && <Header />}

      {/* CONTENU PRINCIPAL */}
      <main className={showLayout ? "flex-1 container mx-auto px-4 py-8" : ""}>
        <div className="space-y-6">
          {/* EN-TÊTE AVEC STATISTIQUES */}
          <ScrollReveal>
            <SectionHeading
              title="Mes signalements"
              subtitle="Suivez l’évolution de vos signalements"
              action={
                <Button onClick={loadMyReports} variant="outline" size="sm" className="rounded-full gap-2">
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  Actualiser
                </Button>
              }
            />
          </ScrollReveal>

          {/* STATISTIQUES */}
          <ScrollReveal delay={0.1}>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard label="Total" value={stats.total} icon={TrendingUp} tone="blue" />
              <StatCard label="Validés" value={stats.confirmed} icon={CheckCircle2} tone="green" />
              <StatCard label="Résolus" value={stats.resolved} icon={CheckCircle2} tone="green" />
              <StatCard label="En cours" value={stats.inProgress} icon={Clock} tone="orange" />
            </div>
          </ScrollReveal>

          {/* NOTIFICATIONS */}
          {recentValidations.length > 0 && (
            <ScrollReveal delay={0.15}>
              <Card className="cf-card border-success/25 bg-success/10">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-3">
                    <Bell className="mt-0.5 h-5 w-5 text-success" aria-hidden="true" />
                    <div className="flex-1">
                      <h3 className="mb-2 font-semibold text-success">Nouveautés</h3>
                      <p className="text-sm text-success/90">
                        {recentValidations.length} de vos signalements ont été traités récemment.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </ScrollReveal>
          )}

          {/* FILTRES */}
          <ScrollReveal delay={0.2}>
            <div className="flex gap-2 flex-wrap">
              <Button
                onClick={() => setFilter('all')}
                variant={filter === 'all' ? 'default' : 'outline'}
                size="sm"
              >
                Tous ({reports.length})
              </Button>
              <Button
                onClick={() => setFilter('confirmed')}
                variant={filter === 'confirmed' ? 'default' : 'outline'}
                size="sm"
              >
                Validés ({stats.confirmed})
              </Button>
              <Button
                onClick={() => setFilter('in_progress')}
                variant={filter === 'in_progress' ? 'default' : 'outline'}
                size="sm"
              >
                En attente de validation ({stats.inProgress})
              </Button>
              <Button
                onClick={() => setFilter('resolved')}
                variant={filter === 'resolved' ? 'default' : 'outline'}
                size="sm"
              >
                Résolus ({stats.resolved})
              </Button>
            </div>
          </ScrollReveal>

          {/* LISTE DES SIGNALEMENTS */}
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="ml-3 text-muted-foreground">Chargement des signalements...</span>
            </div>
          ) : filteredReports.length === 0 ? (
            <ScrollReveal delay={0.1}>
              <Card className="cf-card">
                <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                  <FileText className="h-16 w-16 text-muted-foreground mb-4" />
                  <h3 className="text-xl font-semibold mb-2">
                    {filter === 'all' ? 'Aucun signalement traité' : `Aucun signalement ${filter === 'confirmed' ? 'validé' : filter === 'resolved' ? 'résolu' : 'en attente de validation'}`}
                  </h3>
                  <p className="text-muted-foreground mb-4 max-w-md">
                    {filter === 'all' 
                      ? "Vos signalements en attente sont en cours de traitement par l'administration."
                      : "Aucun signalement ne correspond à ce filtre pour le moment."
                    }
                  </p>
                  {filter !== 'all' && (
                    <Button onClick={() => setFilter('all')} variant="outline">
                      Voir tous les signalements
                    </Button>
                  )}
                </CardContent>
              </Card>
            </ScrollReveal>
          ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {filteredReports.map((report, index) => (
            <ScrollReveal key={report.id} delay={index * 0.05}>
              <button
                type="button"
                onClick={() => navigate(`/mes-signalements/${report.id}`)}
                className="cf-card cf-card-hover group block w-full overflow-hidden text-left"
              >
                <div className="relative">
                  <ReportImage
                    src={report.imageUrl}
                    alt={report.title}
                    className="h-48 w-full transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute right-3 top-3">
                    <StatusBadge status={report.status} className="shadow-sm backdrop-blur" />
                  </div>
                </div>
                <div className="space-y-3 p-5">
                  <h3 className="line-clamp-1 text-lg font-bold group-hover:text-primary">
                    {report.title || "Sans titre"}
                  </h3>
                  <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                    {report.description || "Aucune description"}
                  </p>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                    <CategoryIcon category={report.category as ReportCategory} className="h-3.5 w-3.5" />
                    {CATEGORY_LABELS[report.category as ReportCategory] || report.category}
                  </span>
                  <div className="flex items-center justify-between border-t border-border/70 pt-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      {report.city || "Ville inconnue"}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      {format(new Date(report.createdAt), 'dd MMM yyyy', { locale: fr })}
                    </span>
                  </div>
                  <span className="flex w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors group-hover:bg-primary/90">
                    Voir le détail
                    <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </div>
              </button>
            </ScrollReveal>
          ))}
        </div>
        )}
        </div>
      </main>

      {/* FOOTER - seulement si showLayout = true */}
      {showLayout && <Footer />}
    </div>
  );
}
