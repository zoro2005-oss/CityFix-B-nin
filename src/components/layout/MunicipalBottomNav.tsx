import { useId } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { FileText, LayoutDashboard, MapPinned } from "lucide-react";

export type MunicipalTab = "overview" | "zone" | "reports";

const items = [
  { id: "overview" as const, label: "Accueil", icon: LayoutDashboard, to: "/municipal/dashboard" },
  { id: "zone" as const, label: "Ma zone", icon: MapPinned, to: "/municipal/zone" },
  { id: "reports" as const, label: "Signalements", icon: FileText, to: "/municipal/signalements" },
];

export function MunicipalBottomNav() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const activeLayoutId = useId();

  const activeTab: MunicipalTab = pathname.startsWith("/municipal/signalements")
    ? "reports"
    : pathname.startsWith("/municipal/zone")
      ? "zone"
      : "overview";

  const item = (id: MunicipalTab, icon: React.ReactNode, label: string, onClick?: () => void) => {
    const active = activeTab === id;
    return (
      <motion.button
        layout
        type="button"
        onClick={onClick ?? (() => navigate(items.find((current) => current.id === id)?.to ?? "/municipal/dashboard"))}
        aria-label={label}
        title={label}
        aria-current={active ? "page" : undefined}
        transition={{ type: "spring", stiffness: 420, damping: 34 }}
        className={`relative flex h-10 items-center justify-center gap-2 rounded-full px-2.5 text-xs font-medium transition-colors ${
          active ? "text-primary" : "text-muted-foreground hover:text-foreground"
        }`}
      >
        {active && (
          <motion.span
            layoutId={activeLayoutId}
            className="absolute inset-0 rounded-full bg-primary/10"
            transition={{ type: "spring", stiffness: 420, damping: 34 }}
          />
        )}
        <span className="relative z-10 flex h-5 w-5 shrink-0 items-center justify-center">{icon}</span>
        <AnimatePresence initial={false}>
          {active && (
            <motion.span
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: "auto", opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="relative z-10 overflow-hidden whitespace-nowrap"
            >
              {label}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    );
  };

  return (
    <nav
      className="fixed bottom-3 left-3 right-3 z-50 mx-auto max-w-[1400px] rounded-full border border-border/60 bg-card/70 py-1 text-foreground shadow-[0_10px_32px_rgba(0,0,0,0.12)] backdrop-blur-md dark:border-white/10 dark:bg-[#0b0c0f]/70 dark:text-white dark:shadow-[0_10px_32px_rgba(0,0,0,0.22)] sidebar:hidden"
      aria-label="Navigation municipale"
    >
      <div className="flex h-12 items-center justify-around px-2">
        {item("overview", <LayoutDashboard className="h-5 w-5" aria-hidden="true" />, "Accueil")}
        {item("zone", <MapPinned className="h-5 w-5" aria-hidden="true" />, "Ma zone")}
        {item("reports", <FileText className="h-5 w-5" aria-hidden="true" />, "Signalements")}
      </div>
    </nav>
  );
}
