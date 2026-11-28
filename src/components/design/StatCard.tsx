import { type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Tone = "green" | "blue" | "orange" | "purple";

const tones: Record<Tone, { icon: string; text: string }> = {
  green: { icon: "bg-success/10 text-success", text: "text-success" },
  blue: { icon: "bg-info/10 text-info", text: "text-info" },
  orange: { icon: "bg-warning/10 text-warning", text: "text-warning" },
  purple: { icon: "bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300", text: "text-violet-600 dark:text-violet-300" },
};

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone?: Tone;
  change?: string;
  sparkline?: number[];
}

export function StatCard({ label, value, icon: Icon, tone = "green", change, sparkline }: StatCardProps) {
  const palette = tones[tone];
  const max = sparkline && sparkline.length > 1 ? Math.max(...sparkline) : 0;
  const min = sparkline && sparkline.length > 1 ? Math.min(...sparkline) : 0;
  const points = sparkline
    ? sparkline
        .map((point, index) => {
          const x = (index / (sparkline.length - 1)) * 74;
          const y = 30 - ((point - min) / (max - min || 1)) * 26;
          return `${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(" ")
    : "";

  return (
    <article className="cf-card cf-card-hover flex flex-col justify-between p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-full", palette.icon)}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-5 text-3xl font-bold tracking-tight">{value}</p>
      <div className="mt-3 flex items-end justify-between gap-3">
        <p className="text-xs text-muted-foreground">
          {change && <span className={cn("font-semibold", palette.text)}>{change}</span>}
        </p>
        {sparkline && sparkline.length > 1 && (
          <svg viewBox="0 0 74 32" className="h-8 w-[74px] shrink-0" aria-hidden="true">
            <polyline points={points} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={palette.text} />
          </svg>
        )}
      </div>
    </article>
  );
}
