import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

export interface RotatingPhrase {
  text: string;
  accent?: number[];
}

interface RotatingTextProps {
  texts?: (string | RotatingPhrase)[];
  interval?: number;
  wordDelay?: number;
  className?: string;
}

export function RotatingText({
  texts = [],
  interval = 5000,
  wordDelay = 220,
  className = "",
}: RotatingTextProps) {
  const [index, setIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(0);
  const [phase, setPhase] = useState<"building" | "holding" | "erasing">("building");
  const prefersReducedMotion = useReducedMotion();

  const phrases = useMemo(
    () => texts.map((item) => (typeof item === "string" ? { text: item, accent: [] } : item)),
    [texts],
  );

  const words = phrases[index]?.text.split(/\s+/).filter(Boolean) ?? [];

  useEffect(() => {
    if (phrases.length === 0) return;

    if (phase === "building") {
      if (visibleCount < words.length) {
        const timer = window.setTimeout(() => setVisibleCount((count) => count + 1), wordDelay);
        return () => window.clearTimeout(timer);
      }
      setPhase("holding");
      return;
    }

    if (phase === "holding") {
      const timer = window.setTimeout(() => setPhase("erasing"), interval);
      return () => window.clearTimeout(timer);
    }

    if (visibleCount > 0) {
      const timer = window.setTimeout(() => setVisibleCount((count) => count - 1), wordDelay);
      return () => window.clearTimeout(timer);
    }

    setIndex((previous) => (previous + 1) % phrases.length);
    setVisibleCount(0);
    setPhase("building");
  }, [interval, phase, phrases.length, visibleCount, wordDelay, words.length]);

  if (phrases.length === 0) return null;

  const accent = phrases[index].accent ?? [];
  const duration = prefersReducedMotion ? 0 : 0.28;

  return (
    <span className={`relative block min-h-[3.2em] overflow-hidden ${className}`}>
      <span className="sr-only">{phrases[index].text}</span>
      <span className="block" aria-hidden="true">
        <AnimatePresence>
          {words.slice(0, visibleCount).map((word, position) => (
            <motion.span
              key={`${index}-${position}`}
              className="mr-[0.28em] inline-block whitespace-nowrap"
              initial={{ opacity: 0, x: prefersReducedMotion ? 0 : -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: prefersReducedMotion ? 0 : 16 }}
              transition={{ duration, ease: "easeOut" }}
            >
              {accent.includes(position) ? <span className="text-primary">{word}</span> : word}
            </motion.span>
          ))}
        </AnimatePresence>
      </span>
    </span>
  );
}
