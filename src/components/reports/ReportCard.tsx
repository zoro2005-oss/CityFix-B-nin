import { Card, CardContent } from "@/components/ui/card";
import { Report, CATEGORY_ICONS, CATEGORY_LABELS } from "@/types/report";
import { StatusBadge } from "./StatusBadge";
import { ThumbsUp, MessageCircle, MapPin, Clock, Mic, Play, Pause } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import { useVote } from "@/hooks/useVote";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

export function ReportCard({ report }: { report: Report }) {
  const navigate = useNavigate();
  const { user } = useCitizenAuth();
  const { hasVoted, toggleVote, isLoading } = useVote(report.id);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [localVotes, setLocalVotes] = useState(report.votesCount ?? report.votes ?? 0);

  // Mettre à jour localVotes quand le report recharge
  useEffect(() => {
    setLocalVotes(report.votesCount ?? report.votes ?? 0);
  }, [report.votesCount, report.votes]);

  // Écouter les mises à jour de votes en temps réel
  useEffect(() => {
    const handleVoteUpdate = (e: CustomEvent) => {
      if (e.detail.reportId === report.id) {
        setLocalVotes(e.detail.votes);
      }
    };
    window.addEventListener("vote-updated", handleVoteUpdate as EventListener);
    return () => window.removeEventListener("vote-updated", handleVoteUpdate as EventListener);
  }, [report.id]);

  const handleVote = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) {
      toast.error("Connectez-vous pour voter");
      return;
    }
    toggleVote();
  };

  return (
    <Card
      className="group cursor-pointer overflow-hidden transition-all hover:shadow-lg hover:-translate-y-1"
      onClick={() => navigate(`/signalements/${report.id}`)}
    >
      {report.imageUrl && (
        <div className="relative h-52 overflow-hidden">
          <img
            src={report.imageUrl}
            alt={report.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute left-3 top-3">
            <StatusBadge status={report.status} />
          </div>
          <div className="absolute right-3 top-3 rounded-full bg-card/90 px-2 py-1 text-xs font-medium backdrop-blur-sm">
            {CATEGORY_ICONS[report.category]} {CATEGORY_LABELS[report.category]}
          </div>
        </div>
      )}
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-display text-lg font-semibold leading-tight line-clamp-2 flex-1">
            {report.title}
          </h3>
          {report.audioUrl && (
            <div className="flex-shrink-0 bg-primary/10 rounded-full p-2" title="Note audio disponible">
              <Mic className="h-4 w-4 text-primary" />
            </div>
          )}
        </div>
        <p className="mb-3 text-sm text-muted-foreground line-clamp-2">
          {report.description}
        </p>

        {/* Lecteur audio si présent */}
        {report.audioUrl && (
          <div className="mb-3 p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Mic className="h-4 w-4 text-primary" />
              <span className="text-xs font-medium">Note audio</span>
            </div>
            <audio
              controls
              src={report.audioUrl}
              className="w-full h-8"
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onEnded={() => setIsPlaying(false)}
            />
          </div>
        )}

        <div className="mb-4 flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="h-3 w-3" />
          <span className="line-clamp-1">{report.address}, {report.city}</span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-3">
            <button
              onClick={handleVote}
              disabled={isLoading}
              className={cn(
                "flex items-center gap-1 transition-colors",
                hasVoted
                  ? "text-primary font-semibold"
                  : "text-muted-foreground hover:text-primary"
              )}
            >
              <ThumbsUp className={cn("h-4 w-4", hasVoted && "fill-primary")} />
              <span className="font-medium">{localVotes}</span>
            </button>
            <span className="flex items-center gap-1 text-muted-foreground">
              <MessageCircle className="h-4 w-4" />
              <span>{report.commentsCount}</span>
            </span>
          </div>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            {(() => {
              try {
                const date = new Date(report.createdAt);
                if (isNaN(date.getTime())) {
                  return 'Date invalide';
                }
                return formatDistanceToNow(date, { addSuffix: true, locale: fr });
              } catch (error) {
                return 'Date invalide';
              }
            })()}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
