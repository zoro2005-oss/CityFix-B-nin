import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { CheckCircle2, MousePointerClick, type LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  color: "blue" | "orange" | "green" | "red" | "purple" | "indigo" | "teal";
  onClick?: () => void;
  active?: boolean;
  clickable?: boolean;
}

const toneClasses: Record<StatCardProps["color"], string> = {
  blue: "bg-info/10 text-info",
  orange: "bg-warning/10 text-warning",
  green: "bg-success/10 text-success",
  red: "bg-destructive/10 text-destructive",
  purple: "bg-purple-500/10 text-purple-500",
  indigo: "bg-primary/10 text-primary",
  teal: "bg-secondary/10 text-secondary",
};

export function StatCard({
  title,
  value,
  icon: Icon,
  color,
  onClick,
  active = false,
  clickable = false,
}: StatCardProps) {
  return (
    <Card
      onClick={onClick}
      className={cn(
        "cf-card transition-all",
        clickable && "cf-card-hover cursor-pointer",
        active && "ring-2 ring-primary/40"
      )}
    >
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="mt-2 text-3xl font-bold">
              {typeof value === "number" ? value.toLocaleString("fr-FR") : value}
            </p>
          </div>
          <div className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl", toneClasses[color])}>
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>
        {clickable && (
          <p className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
            {active ? (
              <CheckCircle2 className="h-3.5 w-3.5 text-success" aria-hidden="true" />
            ) : (
              <MousePointerClick className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {active ? "Filtre actif" : "Cliquer pour filtrer"}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
