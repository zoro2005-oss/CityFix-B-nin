import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MapPin } from "lucide-react";

interface SplashScreenProps {
  duration?: number;
}

export function SplashScreen({ duration = 1800 }: SplashScreenProps) {
  const [visible, setVisible] = useState(true);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), duration);
    return () => window.clearTimeout(timer);
  }, [duration]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background text-foreground"
          style={{ backgroundImage: "var(--app-gradient)" }}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.5, ease: "easeOut" }}
          role="status"
          aria-live="polite"
        >
          <div className="relative flex h-24 w-24 items-center justify-center">
            <svg viewBox="0 0 64 64" className="h-20 w-20" aria-hidden="true">
              <circle cx="32" cy="32" r="26" fill="none" className="stroke-muted" strokeWidth="4" />
              <circle
                cx="32"
                cy="32"
                r="26"
                fill="none"
                stroke="hsl(var(--primary))"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray="118 164"
                className={prefersReducedMotion ? "" : "cf-spinner-arc"}
              />
            </svg>
            <span className="absolute flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_6px_20px_rgba(255,104,55,0.35)]">
              <MapPin className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-6 font-display text-xl font-extrabold tracking-tight">
            CityFix <span className="text-primary">Bénin</span>
          </p>
          <p className="mt-2 px-6 text-center text-xs text-muted-foreground">
            Améliorons nos villes, conjointement
          </p>
          <span className="sr-only">Chargement de CityFix Bénin</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
