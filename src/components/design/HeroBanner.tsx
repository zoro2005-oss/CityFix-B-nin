import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, MapPin, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ReportImage } from "./ReportImage";
import { motion, useReducedMotion } from "framer-motion";

interface HeroBannerProps {
  title: ReactNode;
  subtitle: string;
  primaryLabel: string;
  primaryTo: string;
  secondaryLabel?: string;
  secondaryTo?: string;
  images?: string[];
}

export function HeroBanner({ title, subtitle, primaryLabel, primaryTo, secondaryLabel, secondaryTo, images = [] }: HeroBannerProps) {
  const photos = images.slice(0, 3);
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="relative mt-6 min-h-[420px] overflow-hidden rounded-[28px] border border-white/10 bg-[#111827] p-6 text-white shadow-[0_24px_70px_rgba(4,9,20,0.28)] md:p-12" aria-labelledby="hero-title">
      <div className="absolute inset-0 opacity-25" style={{ backgroundImage: "radial-gradient(circle at 78% 20%, rgba(255,107,55,.42), transparent 20rem)" }} aria-hidden="true" />
      <div className="absolute bottom-0 left-0 h-px w-full bg-gradient-to-r from-transparent via-primary/70 to-transparent" aria-hidden="true" />

      <div className="relative grid items-center gap-8 lg:grid-cols-[1.12fr_0.88fr]">
        <div>
          <motion.span
            className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-xs font-semibold text-[#ff9a78]"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Bénin, une ville plus propre, ensemble !
          </motion.span>
          <motion.h1
            id="hero-title"
            className="mt-6 text-3xl font-extrabold leading-tight tracking-tight text-white md:text-5xl"
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
          >
            {title}
          </motion.h1>
          <motion.p
            className="mt-4 max-w-xl text-base leading-relaxed text-slate-300 md:text-lg"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.2, ease: "easeOut" }}
          >
            {subtitle}
          </motion.p>
          <motion.div
            className="mt-8 flex flex-wrap gap-3"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.3, ease: "easeOut" }}
          >
            <Button asChild size="lg" className="rounded-full px-6">
              <Link to={primaryTo}>
                <MapPin className="h-4 w-4" aria-hidden="true" />
                {primaryLabel}
              </Link>
            </Button>
            {secondaryLabel && secondaryTo && (
              <Button asChild size="lg" variant="outline" className="rounded-full border-primary/25 bg-card px-6 text-foreground">
                <Link to={secondaryTo}>
                  {secondaryLabel}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            )}
          </motion.div>
        </div>

        <motion.div
          className="relative mx-auto hidden w-full max-w-md lg:block"
          initial={{ opacity: 0, scale: 0.96, x: 24 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.25, ease: "easeOut" }}
        >
          <div className="grid grid-cols-2 gap-3">
            <ReportImage
              src={photos[0]}
              alt="Photographie d'un signalement citoyen"
              className="h-44 w-full rounded-[26px] shadow-soft"
            />
            <div className="space-y-3 pt-8">
              <ReportImage
                src={photos[1]}
                alt="Photographie d'un problème urbain signalé"
                className="h-32 w-full rounded-2xl shadow-soft"
              />
              <ReportImage
                src={photos[2] ?? photos[0]}
                alt="Photographie d'une intervention dans la ville"
                className="h-24 w-full rounded-2xl shadow-soft"
              />
            </div>
          </div>
          <motion.div
            className="absolute -bottom-4 -left-4 rounded-full bg-card px-4 py-2 text-xs font-semibold text-primary shadow-soft ring-1 ring-primary/10"
            animate={prefersReducedMotion ? undefined : { y: [0, -6, 0] }}
            transition={prefersReducedMotion ? undefined : { duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
          >
            {photos.length > 0 ? "Photos envoyées par les citoyens" : "Votre ville, vos photos"}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
