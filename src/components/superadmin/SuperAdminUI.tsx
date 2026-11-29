import type { ReactNode } from "react";
import { Inbox, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type Tone = "primary" | "warning" | "info" | "success" | "destructive";

const toneClasses: Record<Tone, string> = {
  primary: "border-primary/25 bg-primary/10 text-primary",
  warning: "border-warning/25 bg-warning/10 text-warning",
  info: "border-info/25 bg-info/10 text-info",
  success: "border-success/25 bg-success/10 text-success",
  destructive: "border-destructive/25 bg-destructive/10 text-destructive",
};

const statusTones: Record<string, Tone> = {
  reported: "info",
  pending: "warning",
  confirmed: "success",
  in_progress: "info",
  resolved: "success",
  rejected: "destructive",
  approved: "success",
  pending_approval: "warning",
  suspended: "destructive",
  active: "success",
};

const statusLabels: Record<string, string> = {
  reported: "Signalé",
  pending: "En attente",
  confirmed: "Confirmé",
  in_progress: "En cours",
  resolved: "Résolu",
  rejected: "Rejeté",
  approved: "Approuvé",
  pending_approval: "En attente",
  suspended: "Suspendu",
  active: "Actif",
};

const roleTones: Record<string, Tone> = {
  super_admin: "destructive",
  municipal_admin: "info",
  citizen: "success",
};

const roleLabels: Record<string, string> = {
  super_admin: "Super admin",
  municipal_admin: "Admin municipal",
  citizen: "Citoyen",
};

export function AdminStatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const tone = statusTones[status] ?? "primary";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold",
        toneClasses[tone],
        className,
      )}
    >
      {statusLabels[status] ?? status}
    </span>
  );
}

export function AdminRoleBadge({
  role,
  className,
}: {
  role: string;
  className?: string;
}) {
  const tone = roleTones[role] ?? "primary";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold",
        toneClasses[tone],
        className,
      )}
    >
      {roleLabels[role] ?? role}
    </span>
  );
}

export function AdminLoading({ label = "Chargement..." }: { label?: string }) {
  return (
    <div className="cf-card flex flex-col items-center justify-center gap-3 py-20 text-sm text-muted-foreground">
      <Loader2 className="h-7 w-7 animate-spin text-primary" aria-hidden="true" />
      {label}
    </div>
  );
}

export function AdminEmptyState({
  title = "Aucune donnée",
  description,
  icon: Icon = Inbox,
  action,
}: {
  title?: string;
  description?: string;
  icon?: typeof Inbox;
  action?: ReactNode;
}) {
  return (
    <div className="cf-card flex flex-col items-center justify-center gap-3 py-20 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Icon className="h-7 w-7" aria-hidden="true" />
      </span>
      <p className="font-semibold">{title}</p>
      {description && <p className="max-w-md text-sm text-muted-foreground">{description}</p>}
      {action}
    </div>
  );
}
