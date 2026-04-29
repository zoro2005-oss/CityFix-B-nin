import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CATEGORY_ICONS } from "@/types/report";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { MapPin, Calendar, Loader2, Clock } from "lucide-react";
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
  claimedByOther?: boolean; // ✨ NOUVEAU : Badge si pris en charge par un autre admin
  statusLabelMap?: Record<string, string>;
  getStatusBadgeClass?: (status: string) => string;
  detailLink?: string; // Optional: custom detail link (default: /dashboard/signalement/:id)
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
  statusLabelMap = {},
  getStatusBadgeClass = () => "",
  detailLink,
}: SignalementCardProps) {
  const navigate = useNavigate();
  const categoryIcon = CATEGORY_ICONS[category as keyof typeof CATEGORY_ICONS] || '📋';
  const statusLabel = statusLabelMap[status] || status;
  const badgeClass = getStatusBadgeClass(status);

  const handleCardClick = (e: React.MouseEvent) => {
    // Don't navigate if clicking on action button
    if ((e.target as HTMLElement).closest('button')) {
      return;
    }
    
    const link = detailLink || `/dashboard/signalement/${id}`;
    navigate(link);
  };

  return (
    <Card 
      className="overflow-hidden hover:shadow-lg transition-all duration-300 border border-gray-200 cursor-pointer"
      onClick={handleCardClick}
    >
      <CardContent className="p-0">
        <div className="flex gap-4 p-5">
          {/* Image / Icon */}
          <div className="w-28 h-28 flex-shrink-0 rounded-lg overflow-hidden bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={title}
                className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
              />
            ) : (
              <span className="text-4xl">{categoryIcon}</span>
            )}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0 flex flex-col justify-between">
            {/* Header */}
            <div>
              <div className="flex items-start justify-between gap-3 mb-2">
                <h3 className="font-bold text-lg text-gray-900 line-clamp-1 flex-1 hover:text-primary transition-colors">
                  {title}
                </h3>
                {badgeClass && (
                  <span className={badgeClass}>
                    {statusLabel}
                  </span>
                )}
              </div>

              {description && (
                <p className="text-sm text-gray-600 line-clamp-2 mb-3 leading-relaxed">
                  {description}
                </p>
              )}

              {/* Meta Info */}
              <div className="flex items-center gap-4 text-xs text-gray-500">
                <span className="flex items-center gap-1.5 font-medium">
                  <MapPin className="h-3.5 w-3.5" />
                  {city}
                </span>
                <span className="flex items-center gap-1.5 font-medium">
                  <Calendar className="h-3.5 w-3.5" />
                  {format(new Date(createdAt), 'dd MMM yyyy', { locale: fr })}
                </span>
              </div>
            </div>

            {/* Action Button */}
            {!claimedByOther && showAction && actionLabel && onAction && (
              <Button
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onAction();
                }}
                disabled={isLoading}
                className={`mt-4 w-fit text-xs h-9 px-4 shadow-sm ${
                  actionStatus === 'resolved'
                    ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
                    : 'bg-amber-500 hover:bg-amber-600 text-white'
                }`}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-3 w-3 animate-spin mr-1.5" />
                    Chargement...
                  </>
                ) : (
                  actionLabel
                )}
              </Button>
            )}

            {/* ✨ NOUVEAU : Badge "Déjà pris en charge par un autre admin" */}
            {claimedByOther && (
              <div className="flex items-center gap-2 px-3 py-2 mt-4 
                rounded-lg bg-orange-50 border border-orange-200 text-orange-700 text-xs font-medium w-fit">
                <Clock className="h-3.5 w-3.5" />
                Déjà pris en charge par un autre admin
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
