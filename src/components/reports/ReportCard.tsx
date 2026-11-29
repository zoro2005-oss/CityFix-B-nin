import { Card, CardContent } from "@/components/ui/card";
import { Report, CATEGORY_LABELS } from "@/types/report";
import { StatusBadge } from "./StatusBadge";
import { CategoryIcon } from "@/components/design/CategoryIcon";
import { ReportImage } from "@/components/design/ReportImage";
import { ThumbsUp, MessageCircle, MapPin, Clock, Mic, ArrowRight } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import { useVote } from "@/hooks/useVote";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

export function ReportCard({
  report,
  readOnly = false,
  municipalShell = false,
}: {
  report: Report;
  readOnly?: boolean;
  municipalShell?: boolean;
}) {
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

  const rawDate = (() => {
    try {
      const date = new Date(report.createdAt);
      if (isNaN(date.getTime())) return "Date invalide";
      return formatDistanceToNow(date, { addSuffix: true, locale: fr });
    } catch {
      return "Date invalide";
    }
  })();
  const relativeDate = rawDate.charAt(0).toUpperCase() + rawDate.slice(1);

  return (
    <Card
      className="cf-card cf-card-hover group cursor-pointer overflow-hidden"
      onClick={() =>
        navigate(`/signalements/${report.id}`, {
          state: municipalShell ? { municipalShell: true } : undefined,
        })
      }
    >
      <div className="relative h-44 overflow-hidden">
        <ReportImage
          src={report.imageUrl}
          alt={report.title}
          className="h-full w-full transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3">
          <StatusBadge status={report.status} className="shadow-sm" />
        </div>
        <div className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-card/90 px-3 py-1 text-xs font-medium text-foreground backdrop-blur-sm">
          <CategoryIcon category={report.category} className="h-3.5 w-3.5 text-primary" />
          {CATEGORY_LABELS[report.category]}
        </div>
      </div>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="text-lg font-bold leading-tight line-clamp-2 flex-1">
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
          <MapPin className="h-3 w-3" aria-hidden="true" />
          <span className="line-clamp-1">{report.address}, {report.city}</span>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-4 text-sm">
          <div className="flex items-center gap-3">
            {readOnly ? (
              <span className="flex items-center gap-1 text-muted-foreground">
                <ThumbsUp className="h-4 w-4" aria-hidden="true" />
                <span className="font-medium">{localVotes}</span>
              </span>
            ) : (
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
            )}
            <span className="flex items-center gap-1 text-muted-foreground">
              <MessageCircle className="h-4 w-4" />
              <span>{report.commentsCount}</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" aria-hidden="true" />
              {relativeDate}
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-primary" aria-hidden="true">
              <ArrowRight className="h-4 w-4" />
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
