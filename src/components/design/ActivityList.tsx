import { Clock } from "lucide-react";

export interface ActivityItem {
  id: string;
  title: string;
  detail: string;
  time: string;
}

export function ActivityList({ items }: { items: ActivityItem[] }) {
  if (items.length === 0) {
    return <p className="py-6 text-center text-sm text-muted-foreground">Aucune activité récente.</p>;
  }

  return (
    <ul className="space-y-5">
      {items.map((item) => (
        <li key={item.id} className="flex gap-3">
          <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-success ring-4 ring-success/10" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold leading-snug">{item.title}</p>
            <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{item.detail}</p>
            <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" aria-hidden="true" />
              {item.time}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
