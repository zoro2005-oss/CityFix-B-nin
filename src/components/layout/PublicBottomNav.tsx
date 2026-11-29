import { useId } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Home, MapPin, List, User, Plus, LayoutDashboard } from "lucide-react";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";

export function PublicBottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useCitizenAuth();
  const activeLayoutId = useId();
  const isHome = location.pathname === "/";

  const isActive = (path: string) => location.pathname === path;

  const handleSignaler = () => {
    if (user) {
      navigate("/signaler");
    } else {
      navigate("/connexion", { state: { redirectTo: "/signaler" } });
    }
  };

  const item = (
    path: string,
    icon: React.ReactNode,
    label: string,
    onClick?: () => void,
    activePath: string = path
  ) => {
    const active = isActive(activePath);

    return (
      <motion.button
        layout
        onClick={onClick ?? (() => navigate(path))}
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
    <nav className="fixed bottom-3 left-3 right-3 z-50 mx-auto max-w-[1400px] rounded-full border border-border/60 bg-card/70 py-1 text-foreground shadow-[0_10px_32px_rgba(0,0,0,0.12)] backdrop-blur-md dark:border-white/10 dark:bg-[#0b0c0f]/70 dark:text-white dark:shadow-[0_10px_32px_rgba(0,0,0,0.22)] md:hidden">
      <div className="flex h-12 items-center justify-around px-2">
        {item("/", <Home className="h-5 w-5" />, "Accueil")}
        {item("/carte", <MapPin className="h-5 w-5" />, "Carte")}
        {item("/signalements", <List className="h-5 w-5" />, "Signalements")}
        {user && item(
          "/dashboard",
          <LayoutDashboard className="h-5 w-5" />,
          "Dashboard",
          undefined,
          location.pathname.startsWith("/dashboard") ? location.pathname : "/dashboard"
        )}
        {user || isHome ? (
          item(
            "/signaler",
            <Plus className="h-5 w-5" />,
            "Signaler",
            handleSignaler,
            "/signaler"
          )
        ) : (
          item("/connexion", <User className="h-5 w-5" />, "Connexion")
        )}
      </div>
    </nav>
  );
}
