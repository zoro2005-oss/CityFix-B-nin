import { Card, CardContent } from "@/components/ui/card";
import { Report, CATEGORY_ICONS, CATEGORY_LABELS } from "@/types/report";
import { StatusBadge } from "./StatusBadge";
import { ThumbsUp, MessageCircle, MapPin, Clock, Mic } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import { useVote } from "@/hooks/useVote";
import { useAuth } from "@/hooks/useAuthBackend";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

export function ReportCard({ report }: { report: Report }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { hasVoted, toggleVote, isLoading } = useVote(report.id);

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
        <div className="relative h-48 overflow-hidden">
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

        <div className="mb-3 flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="h-3 w-3" />
          <span>{report.address}</span>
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
              <span className="font-medium">{report.votes}</span>
            </button>
            <span className="flex items-center gap-1 text-muted-foreground">
              <MessageCircle className="h-4 w-4" />
              <span>{report.commentsCount}</span>
            </span>
          </div>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            {formatDistanceToNow(new Date(report.createdAt), { addSuffix: true, locale: fr })}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
