import { Link } from "react-router-dom";
import { ArrowRight, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";

export function CTASection() {
  const { user } = useCitizenAuth();
  if (user) return null;

  return (
    <section className="relative overflow-hidden rounded-[28px] bg-primary p-8 text-center text-white md:p-12">
      <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/10 blur-2xl" aria-hidden="true" />
      <div className="relative">
        <Users className="mx-auto mb-3 h-10 w-10 opacity-80" aria-hidden="true" />
        <h2 className="cf-section-title mx-auto w-fit border-0 text-2xl text-white md:text-3xl">Rejoignez le mouvement</h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-white/80 md:text-base">
          Rejoignez les citoyens qui agissent au quotidien pour améliorer leur cadre de vie au Bénin.
        </p>
        <Button asChild size="lg" variant="secondary" className="mt-6 rounded-full" id="inscription">
          <Link to="/connexion">
            Créer un compte gratuit
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </section>
  );
}
