import { useId } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { LayoutDashboard, ListChecks, Users } from "lucide-react";

const items = [
  { id: "dashboard", label: "Accueil", icon: LayoutDashboard, to: "/superadmin/dashboard" },
  { id: "signalements", label: "Signalements", icon: ListChecks, to: "/superadmin/signalements" },
  { id: "utilisateurs", label: "Utilisateurs", icon: Users, to: "/superadmin/utilisateurs" },
] as const;

type SuperAdminTab = (typeof items)[number]["id"];

export function SuperAdminBottomNav() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const activeLayoutId = useId();

  const activeTab: SuperAdminTab = pathname.startsWith("/superadmin/signalements")
    ? "signalements"
    : pathname.startsWith("/superadmin/utilisateurs")
      ? "utilisateurs"
      : "dashboard";

  const item = (id: SuperAdminTab, icon: React.ReactNode, label: string) => {
    const active = activeTab === id;
    const to = items.find((current) => current.id === id)?.to ?? "/superadmin/dashboard";

    return (
      <motion.button
        layout
        type="button"
        onClick={() => navigate(to)}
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
      aria-label="Navigation super administrateur"
    >
      <div className="flex h-12 items-center justify-around px-2">
        {item("dashboard", <LayoutDashboard className="h-5 w-5" aria-hidden="true" />, "Accueil")}
        {item("signalements", <ListChecks className="h-5 w-5" aria-hidden="true" />, "Signalements")}
        {item("utilisateurs", <Users className="h-5 w-5" aria-hidden="true" />, "Utilisateurs")}
      </div>
    </nav>
  );
}
