import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { ReportForm } from "@/components/reports/ReportForm";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";
import { Plus, ShieldCheck } from "lucide-react";

export default function Signaler() {
  const { user } = useCitizenAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get("edit");

  useEffect(() => {
    if (user?.role === "municipal_admin") {
      navigate("/dashboard");
    }
  }, [user, navigate]);

  return (
    <Layout>
      <div className="container py-6 md:py-10">
        <ScrollReveal>
          <section className="relative mb-6 overflow-hidden rounded-[28px] border border-border/60 bg-card/70 p-6 shadow-[0_18px_55px_rgba(15,23,42,0.07)] backdrop-blur-md md:p-8">
            <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-primary/10 blur-3xl" aria-hidden="true" />
            <div className="absolute -bottom-20 left-1/3 h-40 w-40 rounded-full bg-accent/10 blur-3xl" aria-hidden="true" />
            <div className="relative flex flex-wrap items-center justify-between gap-6">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
                  Participation citoyenne
                </p>
                <h1 className="mt-2 font-display text-3xl font-black leading-tight md:text-4xl">
                  {editId ? "Modifier mon signalement" : "Signaler un problème"}
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground md:text-base">
                  {editId
                    ? "Corrigez les informations demandées puis renvoyez votre signalement pour validation."
                    : "Un problème dans votre quartier ? Décrivez-le en quelques étapes et aidez la ville à agir."}
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/50 px-3 py-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                    Données transmises à la mairie
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/50 px-3 py-1.5">
                    <Plus className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    Photo et localisation possibles
                  </span>
                </div>
              </div>
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[22px] bg-primary text-primary-foreground shadow-lg shadow-primary/20">
                <Plus className="h-8 w-8" aria-hidden="true" />
              </span>
            </div>
          </section>
        </ScrollReveal>

        <ScrollReveal delay={0.08}>
          <ReportForm editReportId={editId || undefined} />
        </ScrollReveal>
      </div>
    </Layout>
  );
}
