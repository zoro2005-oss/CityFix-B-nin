import { useId, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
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
  section?: string;
}

interface SidebarProps {
  items?: SidebarNavItem[];
  homeTo?: string;
  footer?: ReactNode;
}

export function Sidebar({ items = [], homeTo = "/", footer }: SidebarProps) {
  const location = useLocation();
  const activeLayoutId = useId();

  const isActive = (item: SidebarNavItem) => {
    if (item.active !== undefined) return item.active;
    if (!item.to) return false;
    if (item.state?.tab) return location.pathname === item.to && (location.state as { tab?: string } | null)?.tab === item.state.tab;
    return location.pathname === item.to;
  };

  const renderItem = (item: SidebarNavItem) => {
    const active = isActive(item);
    const className = cn(
      "relative flex w-full items-center gap-3 overflow-hidden rounded-2xl px-3 py-2.5 text-sm font-medium transition-colors duration-200",
      active ? "text-primary" : "text-muted-foreground hover:text-primary",
    );
    const content = (
      <>
        {active && (
          <motion.span
            layoutId={`${activeLayoutId}-sidebar-active`}
            className="absolute inset-0 rounded-2xl bg-accent shadow-sm"
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
          />
        )}
        <item.icon className="relative z-10 h-[18px] w-[18px] shrink-0" aria-hidden="true" />
        <span className="relative z-10 flex-1 text-left">{item.label}</span>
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
    <aside className="fixed inset-y-0 left-0 z-50 hidden w-[250px] flex-col border-r border-border/70 bg-card/30 shadow-soft backdrop-blur-xl dark:bg-[#0b0c0f]/30 sidebar:flex" aria-label="Navigation principale">
      <Link to={homeTo} className="flex h-16 shrink-0 items-center gap-3 border-b border-border/70 px-5">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-soft">
          <MapPinned className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="text-base font-bold tracking-tight">CityFix <span className="text-primary">Bénin</span></span>
      </Link>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5" aria-label="Navigation principale">
        {items.map((item, index) => {
          const showSection = Boolean(item.section && item.section !== items[index - 1]?.section);
          return (
            <div key={item.id}>
              {showSection && (
                <p className="px-3 pb-2 pt-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                  {item.section}
                </p>
              )}
              {renderItem(item)}
            </div>
          );
        })}
      </nav>

      {footer && <div className="shrink-0 border-t border-border/70 p-3">{footer}</div>}
    </aside>
  );
}
