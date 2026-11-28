import { Badge } from "@/components/ui/badge";
import { ReportStatus, STATUS_LABELS } from "@/types/report";
import { cn } from "@/lib/utils";

const statusStyles: Record<ReportStatus, string> = {
  pending: "border-warning/25 bg-warning/10 text-warning",
  reported: "border-border bg-muted text-muted-foreground",
  in_progress: "border-info/25 bg-info/10 text-info",
  confirmed: "border-success/25 bg-success/10 text-success",
  resolved: "border-success/25 bg-success/10 text-success",
  rejected: "border-destructive/25 bg-destructive/10 text-destructive",
};

interface StatusBadgeProps {
  status: ReportStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn("rounded-full px-3 py-1 font-semibold", statusStyles[status], className)}
    >
      {STATUS_LABELS[status]}
    </Badge>
  );
}
