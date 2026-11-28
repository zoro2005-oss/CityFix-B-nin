import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CategoryIcon } from "@/components/design/CategoryIcon";
import { ReportImage } from "@/components/design/ReportImage";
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
    navigate(detailLink || `/dashboard/signalement/${id}`);
  };

  return (
    <Card className="cf-card cf-card-hover cursor-pointer overflow-hidden" onClick={handleCardClick}>
      <CardContent className="p-0">
        <div className="flex gap-4 p-5">
          <ReportImage
            src={imageUrl}
            alt={title}
            className="h-28 w-28 shrink-0 rounded-2xl"
          />

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <h3 className="line-clamp-1 text-base font-bold hover:text-primary">{title}</h3>
              {badgeClass && <span className={badgeClass}>{statusLabel}</span>}
            </div>
            <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-primary">
              <CategoryIcon category={category} className="h-3.5 w-3.5" />
              {category}
            </p>
            {description && (
              <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5 font-medium">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                {city}
              </span>
              <span className="flex items-center gap-1.5 font-medium">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                {relativeDate}
              </span>
            </div>

            {!claimedByOther && showAction && actionLabel && onAction && (
              <Button
                size="sm"
                onClick={(event) => {
                  event.stopPropagation();
                  onAction();
                }}
                disabled={isLoading}
                className={`mt-4 h-9 w-fit rounded-full px-4 text-xs text-white ${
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
            )}

            {claimedByOther && (
              <div className="mt-4 flex w-fit items-center gap-2 rounded-xl border border-warning/20 bg-warning/10 px-3 py-2 text-xs font-medium text-warning">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                Déjà pris en charge par un autre admin
              </div>
            )}

            {status === "rejected" && rejectionReason && (
              <div className="mt-3 rounded-r-xl border-l-4 border-destructive bg-destructive/10 p-3">
                <p className="flex items-center gap-2 text-xs font-semibold text-destructive">
                  <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                  Contesté par le citoyen
                </p>
                <p className="mt-1 line-clamp-2 text-xs text-destructive/90">{rejectionReason}</p>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
