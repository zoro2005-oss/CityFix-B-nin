import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useMunicipalReports } from "@/hooks/useMunicipalReports";
import { useMunicipalAuth } from "@/hooks/useMunicipalAuth";
import { CATEGORY_LABELS, CATEGORY_ICONS } from "@/types/report";
import { MapPin, Calendar, Loader2, RefreshCw, CheckCircle2, Clock } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { toast } from "sonner";

type StatusFilter = 'all' | 'confirmed' | 'in_progress' | 'resolved';

function getErrorCode(error: unknown): unknown {
  if (typeof error !== "object" || error === null) return undefined;
  const candidate = error as { code?: unknown; response?: { data?: { code?: unknown } } };
  return candidate.code ?? candidate.response?.data?.code;
}

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export default function SignalementsZone() {
  const navigate = useNavigate();
  const { municipal: user } = useMunicipalAuth();
  const { reports, loading, refetch, updateStatus } = useMunicipalReports();
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [updatingReportId, setUpdatingReportId] = useState<string | null>(null);

  // Afficher le détail d'un signalement
  const handleViewDetail = (reportId: string) => {
    navigate(`/municipal/signalements/${reportId}`);
  };

  // Filtrer les signalements selon le filtre sélectionné
  const filteredReports = filter === 'all'
    ? reports
    : reports.filter(r => r.status === filter);

  // Statistiques
  const stats = {
    total: reports.length,
    confirmed: reports.filter(r => r.status === 'confirmed').length,
    inProgress: reports.filter(r => r.status === 'in_progress').length,
    resolved: reports.filter(r => r.status === 'resolved').length,
  };

  // Prendre en charge un signalement
  const handleClaimReport = async (reportId: string) => {
    try {
      setUpdatingReportId(reportId);
      await updateStatus(reportId, 'in_progress');
      await refetch();
      toast.success('Signalement pris en charge');
    } catch (error) {
      if (getErrorCode(error) === 'ALREADY_CLAIMED') {
        toast.error('Ce signalement a déjà été pris en charge par un autre admin');
        await refetch();
      } else {
        toast.error('Erreur: ' + getErrorMessage(error, 'Impossible de prendre en charge'));
      }
    } finally {
      setUpdatingReportId(null);
    }
  };

  // Marquer comme résolu
  const handleResolveReport = async (reportId: string) => {
    try {
      setUpdatingReportId(reportId);
      await updateStatus(reportId, 'resolved');
      await refetch();
      toast.success('Signalement marqué comme résolu');
    } catch (error) {
      toast.error('Erreur: ' + getErrorMessage(error, 'Impossible de résoudre le signalement'));
    } finally {
      setUpdatingReportId(null);
    }
  };

  return (
    <div className="space-y-6">
          {/* En-tête */}
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="text-3xl font-display font-bold tracking-tight">
                Signalements de ma zone
              </h2>
              <p className="text-muted-foreground mt-1">
                {user?.city ? `${user.city}` : 'Votre zone'}
              </p>
            </div>
            <Button
              onClick={refetch}
              variant="outline"
              className="gap-2"
              disabled={loading}
            >
              <RefreshCw className="h-4 w-4" />
              Actualiser
            </Button>
          </div>

          {/* Statistiques */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Total</p>
                  <p className="text-2xl font-bold">{stats.total}</p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100/50 border-yellow-200">
              <CardContent className="pt-6">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">À traiter</p>
                  <p className="text-2xl font-bold text-yellow-900">{stats.confirmed}</p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-blue-50 to-blue-100/50 border-blue-200">
              <CardContent className="pt-6">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">En cours</p>
                  <p className="text-2xl font-bold text-blue-900">{stats.inProgress}</p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-50 to-green-100/50 border-green-200">
              <CardContent className="pt-6">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Résolus</p>
                  <p className="text-2xl font-bold text-green-900">{stats.resolved}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Filtres */}
          <div className="flex gap-2 flex-wrap">
            <Button
              onClick={() => setFilter('all')}
              variant={filter === 'all' ? 'default' : 'outline'}
              size="sm"
            >
              Tous ({stats.total})
            </Button>
            <Button
              onClick={() => setFilter('confirmed')}
              variant={filter === 'confirmed' ? 'default' : 'outline'}
              size="sm"
            >
              À traiter ({stats.confirmed})
            </Button>
            <Button
              onClick={() => setFilter('in_progress')}
              variant={filter === 'in_progress' ? 'default' : 'outline'}
              size="sm"
            >
              En cours ({stats.inProgress})
            </Button>
            <Button
              onClick={() => setFilter('resolved')}
              variant={filter === 'resolved' ? 'default' : 'outline'}
              size="sm"
            >
              Résolus ({stats.resolved})
            </Button>
          </div>

          {/* Chargement */}
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="ml-3 text-muted-foreground">Chargement des signalements...</span>
            </div>
          ) : filteredReports.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                <p className="text-muted-foreground mb-4">
                  {filter === 'all'
                    ? "Aucun signalement pour le moment"
                    : "Aucun signalement avec ce statut"}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredReports.map((report) => (
                <Card key={report.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                  {/* Image */}
                  <div className="h-40 w-full bg-gradient-to-br from-primary/10 to-primary/5 relative overflow-hidden">
                    {report.imageUrl ? (
                      <img
                        src={report.imageUrl}
                        alt={report.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full text-4xl">
                        {CATEGORY_ICONS[report.category as keyof typeof CATEGORY_ICONS] || '📋'}
                      </div>
                    )}

                    {/* Badge statut */}
                    <div className="absolute top-3 right-3">
                      {report.status === 'confirmed' && (
                        <Badge className="bg-yellow-500 hover:bg-yellow-600">
                          À traiter
                        </Badge>
                      )}
                      {report.status === 'in_progress' && (
                        <Badge className="bg-blue-500 hover:bg-blue-600">
                          En cours
                        </Badge>
                      )}
                      {report.status === 'resolved' && (
                        <Badge className="bg-green-500 hover:bg-green-600">
                          Résolu
                        </Badge>
                      )}
                    </div>
                  </div>

                  {/* Contenu */}
                  <CardContent className="p-5 space-y-3">
                    {/* Titre */}
                    <h3 className="font-bold text-lg text-gray-900 line-clamp-2">
                      {report.title || "Sans titre"}
                    </h3>

                    {/* Description */}
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {report.description || "Aucune description"}
                    </p>

                    {/* Catégorie */}
                    <div>
                      <Badge variant="secondary" className="text-xs">
                        {CATEGORY_ICONS[report.category as keyof typeof CATEGORY_ICONS]}{' '}
                        {CATEGORY_LABELS[report.category as keyof typeof CATEGORY_LABELS] || report.category}
                      </Badge>
                    </div>

                    {/* Infos */}
                    <div className="space-y-2 text-xs text-gray-500 pt-2 border-t">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5" />
                        <span>{report.city || "Ville inconnue"}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>
                          {format(new Date(report.createdAt), 'dd MMM yyyy', { locale: fr })}
                        </span>
                      </div>
                    </div>

                    {/* Boutons action */}
                    <div className="space-y-2 pt-3">
                      <Button
                        onClick={() => handleViewDetail(report.id)}
                        variant="secondary"
                        className="w-full"
                        size="sm"
                      >
                        📋 Voir le détail
                      </Button>

                      {/* ✅ Cas 1 : À traiter → Bouton "Prendre en charge" */}
                      {report.status === 'confirmed' && (
                        <Button
                          onClick={() => handleClaimReport(report.id)}
                          disabled={updatingReportId === report.id}
                          className="w-full bg-amber-500 hover:bg-amber-600 text-white"
                          size="sm"
                        >
                          {updatingReportId === report.id ? (
                            <>
                              <Loader2 className="h-3 w-3 mr-2 animate-spin" />
                              Traitement...
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5 mr-2" />
                              Prendre en charge
                            </>
                          )}
                        </Button>
                      )}

                      {/* ✅ Cas 2 : En cours ET c'est MOI qui ai pris en charge */}
                      {report.status === 'in_progress' && String(report.claimedBy) === String(user?.id) && (
                        <Button
                          onClick={() => handleResolveReport(report.id)}
                          disabled={updatingReportId === report.id}
                          className="w-full bg-green-600 hover:bg-green-700"
                          size="sm"
                        >
                          {updatingReportId === report.id ? (
                            <>
                              <Loader2 className="h-3 w-3 mr-2 animate-spin" />
                              Traitement...
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5 mr-2" />
                              ✅ Marquer résolu
                            </>
                          )}
                        </Button>
                      )}

                      {/* ✅ Cas 3 : En cours mais pris en charge par quelqu'un d'autre */}
                      {report.status === 'in_progress' && report.claimedBy && String(report.claimedBy) !== String(user?.id) && (
                        <div className="flex items-center justify-center gap-2 px-3 py-2 
                          rounded-lg bg-orange-50 border border-orange-200 text-orange-700 text-xs font-medium w-full">
                          <Clock className="h-3.5 w-3.5" />
                          Déjà pris en charge par un autre admin
                        </div>
                      )}

                      {/* ✅ Cas 4 : Résolu */}
                      {report.status === 'resolved' && (
                        <div className="text-center text-xs text-green-600 py-2 font-medium">
                          ✅ Signalement résolu
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
    </div>
  );
}
