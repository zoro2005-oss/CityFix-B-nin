import { Badge } from "@/components/ui/badge";
import { ReportStatus, STATUS_LABELS } from "@/types/report";
import { cn } from "@/lib/utils";

const statusStyles: Record<ReportStatus, string> = {
  pending: "bg-warning/15 text-warning border-warning/30",
  reported: "bg-warning/15 text-warning border-warning/30",
  in_progress: "bg-info/15 text-info border-info/30",
  confirmed: "bg-success/15 text-success border-success/30",
  resolved: "bg-success/15 text-success border-success/30",
  rejected: "bg-destructive/15 text-destructive border-destructive/30",
};

export function StatusBadge({ status }: { status: ReportStatus }) {
  return (
    <Badge variant="outline" className={cn("font-medium", statusStyles[status])}>
      {STATUS_LABELS[status]}
    </Badge>
  );
}
