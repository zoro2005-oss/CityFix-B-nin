import { useParams, useNavigate } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/reports/StatusBadge";
import { CommentsList } from "@/components/comments/CommentsList";
import { useReportsBackend } from "@/hooks/useReportsBackend";
import { useVote } from "@/hooks/useVote";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { CATEGORY_ICONS, CATEGORY_LABELS } from "@/types/report";
import {
  ArrowLeft,
  MapPin,
  Clock,
  ThumbsUp,
  MessageCircle,
  User,
  Mic,
  ExternalLink,
  AlertTriangle,
  Edit,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { useState, useEffect } from "react";

export default function ReportDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useCitizenAuth();
  const { reports, loading } = useReportsBackend();
  const report = reports?.find((r) => r.id === id);
  const { hasVoted, toggleVote, isLoading: isVoting } = useVote(id!);

  const [localVotes, setLocalVotes] = useState<number | null>(null);

  useEffect(() => {
    if (report) setLocalVotes(report.votes);
  }, [report?.votes]);

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail.reportId === id) setLocalVotes(detail.votes);
    };
    window.addEventListener("vote-updated", handler);
    return () => window.removeEventListener("vote-updated", handler);
  }, [id]);

  const handleVote = () => {
    if (!user) {
      toast.error("Connectez-vous pour voter");
      return;
    }
    toggleVote();
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (!report) {
    
    return (
      <Layout>
        <div className="container py-12 text-center">
          <h1 className="mb-4 font-display text-2xl font-bold">
            Signalement introuvable
          </h1>
          <Button onClick={() => navigate("/carte")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Retour à la carte
          </Button>
        </div>
      </Layout>
    );
  }

  // Vérifier les données du signalement

  return (
    <Layout>
      <div className="container py-6">
        <ScrollReveal>
          <Button
            variant="ghost"
            onClick={() => navigate(-1)}
            className="mb-6 gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour
          </Button>
        </ScrollReveal>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            {report.imageUrl && (
              <ScrollReveal delay={0.1}>
                <div className="overflow-hidden rounded-lg">
                  <img
                    src={report.imageUrl}
                    alt={report.title}
                    className="h-[400px] w-full object-cover"
                  />
                </div>
              </ScrollReveal>
            )}

            <ScrollReveal delay={0.15}>
              <div>
                <div className="mb-3 flex items-center gap-3 flex-wrap">
                  <StatusBadge status={report.status} />
                  <span className="inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-sm font-medium">
                    {CATEGORY_ICONS[report.category]} {CATEGORY_LABELS[report.category]}
                  </span>
                </div>

                <h1 className="mb-3 font-display text-3xl font-bold">
                  {report.title}
                </h1>

                <div className="mb-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {report.address}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {(() => {
                      try {
                        const date = new Date(report.createdAt);
                        if (isNaN(date.getTime())) {
                          return 'Date invalide';
                        }
                        return formatDistanceToNow(date, {
                          addSuffix: true,
                          locale: fr,
                        });
                      } catch (error) {
                        return 'Date invalide';
                      }
                    })()}
                  </span>
                  <span className="flex items-center gap-1">
                    <User className="h-4 w-4" />
                    {report.authorName}
                  </span>
                </div>

                <p className="whitespace-pre-wrap text-base leading-relaxed">
                  {report.description}
                </p>

                {/* Bouton Modifier - Visible uniquement si rejeté */}
                {report.status === 'rejected' && (
                  <div className="mt-6">
                    <button
                      onClick={() => navigate(`/signaler?edit=${report.id}`)}
                      className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-lg transition-colors shadow-md hover:shadow-lg"
                    >
                      <Edit className="h-5 w-5" />
                      Modifier mon signalement
                    </button>
                    <p className="mt-2 text-xs text-center text-muted-foreground">
                      Vous pouvez corriger et renvoyer votre signalement
                    </p>
                  </div>
                )}

                {/* Lecteur audio si présent */}
                {report.audioUrl && (
                  <div className="mt-6 p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2 mb-3">
                      <Mic className="h-5 w-5 text-primary" />
                      <span className="font-medium">Note audio du signalement</span>
                    </div>
                    <audio
                      controls
                      src={report.audioUrl}
                      className="w-full"
                    />
                  </div>
                )}
              </div>
            </ScrollReveal>

            <ScrollReveal delay={0.2}>
              <CommentsList reportId={report.id} />
            </ScrollReveal>
          </div>

          <div className="lg:col-span-1">
            <ScrollReveal delay={0.25} direction="left">
              <div className="sticky top-6 space-y-4 rounded-lg border bg-card p-6">
                <h3 className="font-display text-lg font-semibold">
                  Interactions
                </h3>

                <div className="space-y-3">
                  <Button
                    variant={hasVoted ? "default" : "outline"}
                    className="w-full justify-start gap-2"
                    onClick={handleVote}
                    disabled={isVoting}
                  >
                    <ThumbsUp
                      className={cn("h-4 w-4", hasVoted && "fill-current")}
                    />
                    {hasVoted ? "Vote enregistré" : "Voter pour ce signalement"}
                    <span className="ml-auto font-semibold">{localVotes ?? report.votes}</span>
                  </Button>

                  <div className="flex items-center justify-between rounded-lg border bg-muted/50 px-4 py-3">
                    <div className="flex items-center gap-2 text-sm">
                      <MessageCircle className="h-4 w-4" />
                      <span>Commentaires</span>
                    </div>
                    <span className="font-semibold">{report.commentsCount}</span>
                  </div>
                </div>

                <div className="pt-4 space-y-3 border-t">
                  <h4 className="text-sm font-semibold flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    Localisation
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    {report.city}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {(() => {
                      try {
                        const lat = typeof report.latitude === 'string' ? parseFloat(report.latitude) : report.latitude;
                        const lng = typeof report.longitude === 'string' ? parseFloat(report.longitude) : report.longitude;
                        return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
                      } catch (error) {
                        return 'Coordonnées non disponibles';
                      }
                    })()}
                  </p>
                  
                  {/* Carte interactive */}
                  {report.latitude && report.longitude && (
                    <div className="mt-3 rounded-lg overflow-hidden border">
                      <MapContainer
                        center={[report.latitude, report.longitude]}
                        zoom={15}
                        scrollWheelZoom={false}
                        style={{ height: '250px', width: '100%' }}
                      >
                        <TileLayer
                          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />
                        <Marker position={[report.latitude, report.longitude]}>
                          <Popup>
                            <div className="text-sm">
                              <strong>{report.title}</strong>
                              <br />
                              {report.address}
                            </div>
                          </Popup>
                        </Marker>
                      </MapContainer>
                    </div>
                  )}
                  
                  {/* Bouton Google Maps */}
                  {report.latitude && report.longitude && (
                    <a
                      href={`https://www.google.com/maps?q=${report.latitude},${report.longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 w-full px-3 py-2 text-xs font-medium text-primary bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors"
                    >
                      <ExternalLink className="h-3 w-3" />
                      Ouvrir dans Google Maps
                    </a>
                  )}
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </Layout>
  );
}
