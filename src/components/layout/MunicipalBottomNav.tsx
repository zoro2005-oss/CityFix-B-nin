import { useId } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Home, ScanSearch, ClipboardList } from "lucide-react";

type MunicipalTab = 'overview' | 'zone' | 'reports';

interface MunicipalBottomNavProps {
  activeTab: MunicipalTab;
  onTabChange: (tab: MunicipalTab) => void;
}

export function MunicipalBottomNav({ activeTab, onTabChange }: MunicipalBottomNavProps) {
  const navigate = useNavigate();
  const activeLayoutId = useId();

  const handleAccueil = () => {
    navigate('/dashboard', { state: { tab: 'overview' } });
  };

  const handleVisuel = () => {
    navigate('/dashboard', { state: { tab: 'zone' } });
  };

  const handleSignalements = () => {
    onTabChange('reports');
    navigate('/signalements');
  };

  const tabItem = (id: MunicipalTab, icon: React.ReactNode, label: string, onClick: () => void) => {
    const active = activeTab === id;

    return (
      <motion.button
        layout
        onClick={onClick}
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
    <nav className="fixed bottom-3 left-3 right-3 z-40 mx-auto max-w-[1400px] rounded-full border border-border/60 bg-card/70 py-1 text-foreground shadow-[0_10px_32px_rgba(0,0,0,0.12)] backdrop-blur-md dark:border-white/10 dark:bg-[#0b0c0f]/70 dark:text-white dark:shadow-[0_10px_32px_rgba(0,0,0,0.22)] md:hidden">
      <div className="relative flex h-12 items-center justify-around px-1">
        {tabItem('overview', <Home className="h-5 w-5" />, "Accueil", handleAccueil)}

        <motion.button
          layout
          onClick={handleVisuel}
          aria-label="Visuel"
          title="Visuel"
          aria-current={activeTab === 'zone' ? "page" : undefined}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          transition={{ type: "spring", stiffness: 420, damping: 34 }}
          className={`relative flex h-10 items-center justify-center gap-2 rounded-full px-2.5 text-xs font-medium transition-colors ${
            activeTab === 'zone' ? "bg-amber-400 text-white" : "text-amber-500 hover:bg-amber-400/10"
          }`}
        >
          <span className="relative z-10 flex h-5 w-5 shrink-0 items-center justify-center">
            <ScanSearch className="h-5 w-5" />
          </span>
          <AnimatePresence initial={false}>
            {activeTab === 'zone' && (
              <motion.span
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: "auto", opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="relative z-10 overflow-hidden whitespace-nowrap"
              >
                Visuel
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>

        {tabItem('reports', <ClipboardList className="h-6 w-6" />, "Signalements", handleSignalements)}
      </div>
    </nav>
  );
}
