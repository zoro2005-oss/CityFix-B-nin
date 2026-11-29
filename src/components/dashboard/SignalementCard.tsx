import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CategoryIcon } from "@/components/design/CategoryIcon";
import { ReportImage } from "@/components/design/ReportImage";
import { CATEGORY_LABELS, type ReportCategory } from "@/types/report";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import { MapPin, Calendar, Loader2, Clock, AlertTriangle } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface SignalementCardProps {
  id: string;
  title: string;
  description?: string;
  category: string;
  status: string;
  city: string;
  createdAt: string;
  imageUrl?: string;
  actionLabel?: string;
  actionStatus?: string;
  onAction?: () => void;
  isLoading?: boolean;
  showAction?: boolean;
  claimedByOther?: boolean;
  rejectionReason?: string | null;
  statusLabelMap?: Record<string, string>;
  getStatusBadgeClass?: (status: string) => string;
  detailLink?: string;
}

export function SignalementCard({
  id,
  title,
  description,
  category,
  status,
  city,
  createdAt,
  imageUrl,
  actionLabel,
  actionStatus,
  onAction,
  isLoading = false,
  showAction = true,
  claimedByOther = false,
  rejectionReason,
  statusLabelMap = {},
  getStatusBadgeClass = () => "",
  detailLink,
}: SignalementCardProps) {
  const navigate = useNavigate();
  const statusLabel = statusLabelMap[status] || status;
  const badgeClass = getStatusBadgeClass(status);
  const categoryLabel = CATEGORY_LABELS[category as ReportCategory] ?? category;
  const relativeDate = (() => {
    try {
      const date = new Date(createdAt);
      if (isNaN(date.getTime())) return "Date invalide";
      const value = formatDistanceToNow(date, { addSuffix: true, locale: fr });
      return value.charAt(0).toUpperCase() + value.slice(1);
    } catch {
      return "Date invalide";
    }
  })();

  const handleCardClick = (event: React.MouseEvent) => {
    if ((event.target as HTMLElement).closest("button")) return;
    navigate(detailLink || `/municipal/signalements/${id}`);
  };

  return (
    <Card className="cf-card cf-card-hover group flex h-full cursor-pointer flex-col overflow-hidden" onClick={handleCardClick}>
      <div className="relative h-44 overflow-hidden">
        <ReportImage
          src={imageUrl}
          alt={title}
          className="h-full w-full transition-transform duration-300 group-hover:scale-105"
        />
        {badgeClass && (
          <div className="absolute left-3 top-3">
            <span className={badgeClass}>{statusLabel}</span>
          </div>
        )}
        <div className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-card/90 px-3 py-1 text-xs font-medium text-foreground backdrop-blur-sm dark:bg-[#0b0c0f]/80 dark:text-white">
          <CategoryIcon category={category} className="h-3.5 w-3.5 text-primary" />
          {categoryLabel}
        </div>
      </div>

      <CardContent className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 text-lg font-bold leading-tight group-hover:text-primary">{title}</h3>
        {description && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5 font-medium">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            {city}
          </span>
          <span className="flex items-center gap-1.5 font-medium">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            {relativeDate}
          </span>
        </div>

        {status === "rejected" && rejectionReason && (
          <div className="mt-3 rounded-r-xl border-l-4 border-destructive bg-destructive/10 p-3">
            <p className="flex items-center gap-2 text-xs font-semibold text-destructive">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              Contesté par le citoyen
            </p>
            <p className="mt-1 line-clamp-2 text-xs text-destructive/90">{rejectionReason}</p>
          </div>
        )}

        {claimedByOther && (
          <div className="mt-3 flex w-fit items-center gap-2 rounded-xl border border-warning/20 bg-warning/10 px-3 py-2 text-xs font-medium text-warning">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            Déjà pris en charge par un autre admin
          </div>
        )}

        {!claimedByOther && showAction && actionLabel && onAction && (
          <div className="mt-4 border-t border-border/70 pt-4">
            <Button
              type="button"
              size="sm"
              onClick={(event) => {
                event.stopPropagation();
                onAction();
              }}
              disabled={isLoading}
              className={`h-10 w-full rounded-full text-xs font-semibold text-white ${
                actionStatus === "resolved" ? "bg-success hover:bg-success/90" : "bg-primary hover:bg-primary/90"
              }`}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-1.5 h-3 w-3 animate-spin" aria-hidden="true" />
                  Chargement...
                </>
              ) : (
                actionLabel
              )}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
