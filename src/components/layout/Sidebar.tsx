import { Link, useLocation } from "react-router-dom";
import { MapPinned, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SidebarNavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  to?: string;
  state?: Record<string, unknown>;
  onClick?: () => void;
  active?: boolean;
}

interface SidebarProps {
  items?: SidebarNavItem[];
}

export function Sidebar({ items = [] }: SidebarProps) {
  const location = useLocation();

  const isActive = (item: SidebarNavItem) => {
    if (item.active !== undefined) return item.active;
    if (!item.to) return false;
    if (item.state?.tab) return location.pathname === item.to && (location.state as { tab?: string } | null)?.tab === item.state.tab;
    return location.pathname === item.to;
  };

  const renderItem = (item: SidebarNavItem) => {
    const active = isActive(item);
    const className = cn(
      "flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition-colors duration-200",
      active
        ? "bg-accent text-primary shadow-sm"
        : "text-muted-foreground hover:bg-accent/60 hover:text-primary",
    );
    const content = (
      <>
        <item.icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
        <span className="flex-1 text-left">{item.label}</span>
      </>
    );

    if (item.onClick) {
      return (
        <button key={item.id} type="button" className={className} onClick={item.onClick} aria-current={active ? "page" : undefined}>
          {content}
        </button>
      );
    }

    return (
      <Link
        key={item.id}
        to={item.to ?? "/"}
        state={item.state}
        className={className}
        aria-current={active ? "page" : undefined}
      >
        {content}
      </Link>
    );
  };

  return (
    <aside className="fixed inset-y-0 left-0 z-50 hidden w-[250px] flex-col border-r border-border/70 bg-card/95 shadow-soft backdrop-blur-xl sidebar:flex" aria-label="Navigation principale">
      <Link to="/" className="flex h-16 shrink-0 items-center gap-3 border-b border-border/70 px-5">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-soft">
          <MapPinned className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="text-base font-bold tracking-tight">CityFix <span className="text-primary">Bénin</span></span>
      </Link>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
        {items.map(renderItem)}
      </nav>
    </aside>
  );
}
