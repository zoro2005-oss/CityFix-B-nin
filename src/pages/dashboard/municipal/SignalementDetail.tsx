import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { api } from "@/integrations/api/client";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { CATEGORY_ICONS, CATEGORY_LABELS } from "@/types/report";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { ArrowLeft, MapPin, Calendar, User, FileText, Loader2, CheckCircle, Clock, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

interface ReportDetail {
  id: string;
  title: string;
  description: string;
  category: string;
  status: string;
  city: string;
  address: string;
  latitude: number;
  longitude: number;
  imageUrl?: string;
  audioUrl?: string;
  createdAt: string;
  updatedAt?: string;
  reporterName?: string;
  votesCount?: number;
  commentsCount?: number;
  assignedTo?: string | null;
  rejectionReason?: string | null;
  citizenConfirmed?: boolean | null;
}

interface SignalementDetailProps {
  embeddedId?: string;
  onBack?: () => void;
}

export default function SignalementDetail({ embeddedId, onBack }: SignalementDetailProps) {
  const { id: paramId } = useParams<{ id: string }>();
  const id = embeddedId || paramId;
  const navigate = useNavigate();
  const { token, user } = useCitizenAuth();
  const [report, setReport] = useState<ReportDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const statusLabelMap: Record<string, string> = {
    reported: "Signalé",
    pending: "En attente",
    in_progress: "En cours",
    confirmed: "Confirmé",
    resolved: "Résolu",
    rejected: "Rejeté"
  };

  const getStatusBadgeClass = (status: string) => {
    const baseClass = "inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold transition-all";
    const statusClasses: Record<string, string> = {
      reported: "bg-yellow-100 text-yellow-800 border border-yellow-200",
      pending: "bg-amber-100 text-amber-800 border border-amber-200",
      in_progress: "bg-blue-100 text-blue-800 border border-blue-200",
      confirmed: "bg-green-100 text-green-800 border border-green-200",
      resolved: "bg-emerald-500 text-white border border-emerald-600",
      rejected: "bg-red-100 text-red-800 border border-red-200"
    };
    return `${baseClass} ${statusClasses[status] || statusClasses.reported}`;
  };

  const formatCoord = (value: any): string => {
    const num = Number(value);
    return isNaN(num) ? "—" : num.toFixed(4);
  };

  const formatDateSafe = (date: any): string => {
    if (!date) return "Date inconnue";
    const d = new Date(date);
    if (isNaN(d.getTime())) return "Date invalide";
    return format(d, 'dd MMMM yyyy à HH:mm', { locale: fr });
  };

  const categoryIcon = report ? (CATEGORY_ICONS[report.category as keyof typeof CATEGORY_ICONS] || '📋') : '';

  // 🧮 Normaliser les coordonnées
  const lat = report ? Number(report.latitude) : NaN;
  const lng = report ? Number(report.longitude) : NaN;
  const claimedBy = report ? (report as any).claimedBy ?? (report as any).assignedTo ?? null : null;
  const isMyReport = claimedBy && String(claimedBy) === String(user?.id);
  const isClaimedByOther = claimedBy && !isMyReport;

  // 🖼️ Récupérer l'image depuis plusieurs sources possibles
  const getImageUrl = (): string | null => {
    if (!report) return null;
    return (report as any).imageUrl || 
           (report as any).image_url
             ? `${(import.meta.env.VITE_API_URL || 'http://localhost:3001').replace(/\/$/, '')}/${((report as any).image_url || '').replace(/^\//, '')}`
             : null;
  };

  useEffect(() => {
    const fetchReport = async () => {
      if (!id) return;

      try {
        setLoading(true);
        const data = await api.getReport(id);
        console.log('📋 REPORT DETAIL =', data);
        setReport(data);
        console.log('🔍 assignedTo:', data.assignedTo, 'user.id:', user?.id);
      } catch (error: any) {
        console.error('Erreur chargement rapport:', error);
        toast.error('Impossible de charger ce signalement');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [id, navigate]);

  const handleStatusChange = async (newStatus: string) => {
    if (!id || !token) return;

    try {
      setUpdating(true);
      let raisonRejet: string | undefined;

      if (newStatus === 'rejected') {
        const motif = window.prompt("Saisissez le motif du rejet :");

        if (!motif || !motif.trim()) {
          toast.error("Vous devez fournir un motif de rejet");
          return;
        }

        raisonRejet = motif.trim();
      }

      await api.updateReportStatus(token, id, newStatus, raisonRejet);
      setReport(prev => prev ? { ...prev, status: newStatus } : null);
      toast.success(`✅ Statut changé en "${statusLabelMap[newStatus]}"`);
    } catch (error: any) {
      toast.error(error.message || 'Erreur lors de la mise à jour');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className={embeddedId ? "" : "min-h-screen"} style={embeddedId ? {} : { display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!report) {
    return (
      <div className={embeddedId ? "" : "min-h-screen"} style={embeddedId ? {} : { display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Card>
          <CardContent className="py-12 px-8 text-center">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-4">Signalement non trouvé</p>
            <Button onClick={() => onBack ? onBack() : navigate('/dashboard')} variant="outline">
              Retour au dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const wrapperClasses = embeddedId ? "space-y-6" : "min-h-screen bg-gradient-to-br from-background via-muted/20 to-accent/10 py-8 px-4";

  return (
    <div className={wrapperClasses}>
      <div className={embeddedId ? "space-y-6" : "max-w-4xl mx-auto space-y-6"}>
        {/* Header */}
        <ScrollReveal>
          <div className="flex items-center gap-4 mb-6">
            <Button
              variant="outline"
              onClick={() => onBack ? onBack() : navigate('/dashboard')}
              className="gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Retour
            </Button>
          </div>
        </ScrollReveal>

        {/* Image */}
        <ScrollReveal>
          {getImageUrl() ? (
            <Card className="overflow-hidden">
              <img
                src={getImageUrl()!}
                alt={report.title}
                className="w-full h-96 object-cover"
              />
            </Card>
          ) : (
            <Card className="overflow-hidden">
              <div className="w-full h-96 flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
                <div className="text-center">
                  <FileText className="h-16 w-16 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-600">Pas d'image disponible</p>
                </div>
              </div>
            </Card>
          )}
        </ScrollReveal>

        {/* Titre et Statut */}
        <ScrollReveal delay={0.1}>
          <Card>
            <CardContent className="pt-8">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <h1 className="text-4xl font-display font-bold mb-2">{report.title}</h1>
                  <div className="flex items-center gap-2 text-lg text-gray-600">
                    <span className="text-3xl">{categoryIcon}</span>
                    {CATEGORY_LABELS[report.category as keyof typeof CATEGORY_LABELS]}
                  </div>
                </div>
                <Badge className={getStatusBadgeClass(report.status)}>
                  {statusLabelMap[report.status]}
                </Badge>
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>

        {/* Infos principales */}
        <ScrollReveal delay={0.2}>
          <div className="grid gap-4 md:grid-cols-2">
            {/* Localisation */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Localisation
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div>
                  <p className="text-sm text-gray-600">Ville</p>
                  <p className="font-semibold">{report.city}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Adresse</p>
                  <p className="font-semibold">{report.address}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Coordonnées GPS</p>
                  <p className="text-sm font-mono">
                    📍 {isNaN(lat) ? "—" : lat.toFixed(6)}, {isNaN(lng) ? "—" : lng.toFixed(6)}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Données temporelles */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Dates
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div>
                  <p className="text-sm text-gray-600">Signalé le</p>
                  <p className="font-semibold">
                    {formatDateSafe(report.createdAt)}
                  </p>
                </div>
                {report.updatedAt && (
                  <div>
                    <p className="text-sm text-gray-600">Dernière mise à jour</p>
                    <p className="font-semibold">
                      {formatDateSafe(report.updatedAt)}
                    </p>
                  </div>
                )}
                {report.reporterName && (
                  <div className="pt-2 border-t">
                    <p className="text-sm text-gray-600">Signalé par</p>
                    <p className="font-semibold flex items-center gap-1">
                      <User className="h-4 w-4" />
                      {report.reporterName || 'Anonyme'}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </ScrollReveal>

        {/* 🗺️ Carte Interactive */}
        {!isNaN(lat) && !isNaN(lng) && (
          <ScrollReveal delay={0.25}>
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  🗺️ Localisation interactive
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="w-full h-96 rounded-lg overflow-hidden border border-gray-200 shadow-sm">
                  <iframe
                    width="100%"
                    height="100%"
                    src={`https://www.openstreetmap.org/export/embed.html?bbox=${
                      (lng - 0.02).toFixed(6)
                    }%2C${
                      (lat - 0.02).toFixed(6)
                    }%2C${
                      (lng + 0.02).toFixed(6)
                    }%2C${
                      (lat + 0.02).toFixed(6)
                    }&layer=mapnik&marker=${lat}%2C${lng}`}
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </CardContent>
            </Card>
          </ScrollReveal>
        )}

        {/* Description */}
        <ScrollReveal delay={0.3}>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                {report.description}
              </p>
            </CardContent>
          </Card>
        </ScrollReveal>

        {/* Statistiques */}
        <ScrollReveal delay={0.4}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <CardContent className="flex items-center gap-4 pt-6">
                <div className="rounded-xl bg-blue-100 p-3">
                  <FileText className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Commentaires</p>
                  <p className="text-2xl font-bold">{report.commentsCount || 0}</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center gap-4 pt-6">
                <div className="rounded-xl bg-pink-100 p-3">
                  <CheckCircle className="h-6 w-6 text-pink-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Soutiens</p>
                  <p className="text-2xl font-bold">{report.votesCount || 0}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </ScrollReveal>

        {/* Actions */}
        <ScrollReveal delay={0.5}>
          <Card className="border-2 border-primary/50">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                {/* Prendre en charge */}
                {report.status === 'confirmed' && !claimedBy && (
                  <Button
                    onClick={() => handleStatusChange('in_progress')}
                    disabled={updating}
                    className="bg-amber-500 hover:bg-amber-600 text-white h-10"
                  >
                    {updating ? <><Loader2 className="h-4 w-4 animate-spin mr-2" />Chargement...</> : '▶️ Prendre en charge'}
                  </Button>
                )}

                {/* Pris par quelqu'un d'autre */}
                {report.status === 'in_progress' && isClaimedByOther && (
                  <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-orange-50 border border-orange-200 text-orange-700 text-sm">
                    <Clock className="h-4 w-4" />
                    Déjà pris en charge par un autre admin
                  </div>
                )}

                {/* Marquer résolu - seulement celui qui a claimé */}
                {report.status === 'in_progress' && isMyReport && (
                  <Button
                    onClick={() => handleStatusChange('resolved')}
                    disabled={updating}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white h-10"
                  >
                    {updating ? <><Loader2 className="h-4 w-4 animate-spin mr-2" />Chargement...</> : '✅ Marquer résolu'}
                  </Button>
                )}

                {/* Rejeter - seulement celui qui a claimé */}
                {report.status === 'in_progress' && isMyReport && (
                  <Button
                    variant="outline"
                    onClick={() => handleStatusChange('confirmed')}
                    disabled={updating}
                    className="border-red-300 text-red-600 hover:bg-red-50"
                  >
                    ↩️ Remettre en attente
                  </Button>
                )}

                {report.status === 'resolved' && (
                  <div className="sm:col-span-2 flex items-center justify-center p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
                    <CheckCircle className="h-6 w-6 text-emerald-600 mr-2" />
                    <span className="text-emerald-700 font-semibold">Signalement résolu ✅</span>
                  </div>
                )}

                {/* ⚠️ Signalement rejeté par le citoyen — motif visible par l'admin */}
                {report.status === 'rejected' && report.rejectionReason && (
                  <div className="sm:col-span-2">
                    <div className="p-4 bg-red-50 border-l-4 border-red-500 rounded-r-lg">
                      <div className="flex items-start gap-3">
                        <AlertTriangle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <h4 className="font-semibold text-red-900 mb-1">
                            ⚠️ Contesté par le citoyen
                          </h4>
                          <p className="text-red-800 text-sm leading-relaxed">
                            {report.rejectionReason}
                          </p>
                          <p className="text-red-600 text-xs mt-2">
                            Le citoyen a vérifié sur le terrain et indique que le problème n'est pas résolu. Veuillez reprendre le traitement.
                          </p>
                        </div>
                      </div>
                    </div>
                    {/* Bouton pour reprendre en charge */}
                    <Button
                      onClick={() => handleStatusChange('confirmed')}
                      disabled={updating}
                      className="w-full mt-3 bg-amber-500 hover:bg-amber-600 text-white"
                    >
                      {updating ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                      🔄 Reprendre le traitement
                    </Button>
                  </div>
                )}

                <Button
                  variant="outline"
                  onClick={() => onBack ? onBack() : navigate('/dashboard')}
                  className="sm:col-span-2"
                >
                  ← Retour au dashboard
                </Button>
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>
      </div>
    </div>
  );
}
