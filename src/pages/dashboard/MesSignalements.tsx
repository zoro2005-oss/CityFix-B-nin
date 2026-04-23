import { useState, useEffect } from "react";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";
import { api } from "@/integrations/api/client";
import { CATEGORY_LABELS, CATEGORY_ICONS, STATUS_LABELS } from "@/types/report";
import { FileText, MapPin, Calendar, ChevronRight, Loader2, RefreshCw, CheckCircle2, Clock, TrendingUp, Bell } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { useNavigate } from "react-router-dom";
import type { Report } from "@/types/report";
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
      console.warn('MesSignalements: Token manquant');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      console.log('MesSignalements: Chargement avec token:', token.substring(0, 20) + '...');
      
      const userReports = await api.getMyReports(token);
      console.log('MesSignalements: Signalements reçus:', userReports.length, userReports);
      console.log('STATUTS:', userReports.map(r => r.status));
      
      // Filtrer les signalements vides/nulls
      const cleanReports = userReports.filter(
        (r) =>
          r.title?.trim() &&
          r.description?.trim() &&
          r.city?.trim()
      );
      console.log('MesSignalements: Après filtrage:', cleanReports.length, 'signalements valides');
      
      setReports(cleanReports);
      toast.success('Signalements actualisés');
    } catch (error: any) {
      console.error('MesSignalements: Erreur chargement:', error);
      console.error('MesSignalements: Message erreur:', error.message);
      toast.error('Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMyReports();
  }, [token]);

  // DEBUG: Afficher les signalements rejetés avec leur motif
  useEffect(() => {
    if (reports && reports.length > 0) {
      const rejectedReports = reports.filter(r => r.status === 'rejected');
      console.log('🔍 SIGNALEMENTS REJETÉS:', rejectedReports.length);
      rejectedReports.forEach(r => {
        console.log(`  - ID: ${r.id}, Status: ${r.status}, Motif:`, r.rejectionReason);
      });
    }
  }, [reports]);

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
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-3xl font-display font-bold tracking-tight">Mes Signalements</h2>
                <p className="text-muted-foreground mt-1">
                  Suivez l'évolution de vos signalements
                </p>
              </div>
              <Button
                onClick={loadMyReports}
                variant="outline"
                className="gap-2"
              >
                <RefreshCw className="h-4 w-4" />
                Actualiser
              </Button>
            </div>
          </ScrollReveal>

          {/* STATISTIQUES */}
          <ScrollReveal delay={0.1}>
            <div className="grid gap-4 md:grid-cols-4">
              <Card className="bg-gradient-to-br from-blue-50 to-blue-100/50 border-blue-200">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-500 rounded-lg">
                      <TrendingUp className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total</p>
                      <p className="text-2xl font-bold text-blue-900">{stats.total}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-green-50 to-green-100/50 border-green-200">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-500 rounded-lg">
                      <CheckCircle2 className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Validés</p>
                      <p className="text-2xl font-bold text-green-900">{stats.confirmed}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100/50 border-emerald-200">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-500 rounded-lg">
                      <CheckCircle2 className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Résolus</p>
                      <p className="text-2xl font-bold text-emerald-900">{stats.resolved}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-amber-50 to-amber-100/50 border-amber-200">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-amber-500 rounded-lg">
                      <Clock className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">En cours</p>
                      <p className="text-2xl font-bold text-amber-900">{stats.inProgress}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </ScrollReveal>

          {/* NOTIFICATIONS */}
          {recentValidations.length > 0 && (
            <ScrollReveal delay={0.15}>
              <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-3">
                    <Bell className="h-5 w-5 text-purple-600 mt-0.5" />
                    <div className="flex-1">
                      <h3 className="font-semibold text-purple-900 mb-2">🎉 Nouveautés !</h3>
                      <p className="text-sm text-purple-700">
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
              <Card>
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
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredReports.map((report, index) => (
            <ScrollReveal key={report.id} delay={index * 0.05}>
              <div
                className="group bg-white rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100 hover:scale-[1.02] cursor-pointer"
                onClick={() => navigate(`/mes-signalements/${report.id}`)}
              >
                {/* IMAGE */}
                <div className="h-48 w-full bg-gradient-to-br from-primary/10 to-primary/5 relative overflow-hidden">
                  {report.imageUrl ? (
                    <img
                      src={report.imageUrl}
                      alt={report.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-6xl">
                      {CATEGORY_ICONS[report.category as keyof typeof CATEGORY_ICONS] || '📋'}
                    </div>
                  )}
                  
                  {/* Badge statut sur l'image */}
                  <div className="absolute top-3 right-3">
                    {report.status === 'pending' && (
                      <span className="px-3 py-1.5 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800 shadow-sm backdrop-blur-sm">
                        ⏳ En attente
                      </span>
                    )}
                    {report.status === 'confirmed' && (
                      <span className="px-3 py-1.5 text-xs font-semibold rounded-full bg-green-100 text-green-800 shadow-sm backdrop-blur-sm">
                        ✅ Validé
                      </span>
                    )}
                    {report.status === 'rejected' && (
                      <span className="px-3 py-1.5 text-xs font-semibold rounded-full bg-red-100 text-red-800 shadow-sm backdrop-blur-sm">
                        ❌ Rejeté
                      </span>
                    )}
                    {report.status === 'in_progress' && (
                      <span className="px-3 py-1.5 text-xs font-semibold rounded-full bg-blue-100 text-blue-800 shadow-sm backdrop-blur-sm">
                        🔧 En attente de validation
                      </span>
                    )}
                    {report.status === 'resolved' && (
                      <span className="px-3 py-1.5 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-800 shadow-sm backdrop-blur-sm">
                        ✅ Résolu
                      </span>
                    )}
                  </div>
                </div>

                {/* CONTENU */}
                <div className="p-5 space-y-3">
                  {/* TITRE */}
                  <h3 className="font-bold text-lg text-gray-900 line-clamp-1 group-hover:text-primary transition-colors">
                    {report.title || "Sans titre"}
                  </h3>

                  {/* DESCRIPTION */}
                  <p className="text-sm text-gray-600 line-clamp-2 leading-relaxed">
                    {report.description || "Aucune description"}
                  </p>

                  {/* CATÉGORIE */}
                  <div>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-semibold">
                      {CATEGORY_ICONS[report.category as keyof typeof CATEGORY_ICONS]}
                      {CATEGORY_LABELS[report.category as keyof typeof CATEGORY_LABELS] || report.category}
                    </span>
                  </div>

                  {/* INFOS */}
                  <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-gray-100">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5" />
                      <span className="font-medium">{report.city || "Ville inconnue"}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" />
                      <span className="font-medium">
                        {format(new Date(report.createdAt), 'dd MMM yyyy', { locale: fr })}
                      </span>
                    </div>
                  </div>

                  {/* BOUTON ACTION */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/mes-signalements/${report.id}`);
                    }}
                    className="w-full mt-3 bg-primary hover:bg-primary/90 text-white py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 group-hover:shadow-md"
                  >
                    Voir le détail
                    <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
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
