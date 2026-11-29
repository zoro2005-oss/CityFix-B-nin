import { Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  return (
    <Layout>
      <section className="container flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
        <p className="font-display text-7xl font-extrabold text-primary">404</p>
        <h1 className="mt-4 font-display text-2xl font-bold md:text-3xl">Cette page n'existe pas</h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
          Le lien est peut-être obsolète ou la page a été déplacée. Vous pouvez revenir à l'accueil ou consulter les signalements publics.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild className="rounded-full">
            <Link to="/">Retour à l'accueil</Link>
          </Button>
          <Button asChild variant="outline" className="rounded-full">
            <Link to="/signalements">Voir les signalements</Link>
          </Button>
        </div>
      </section>
    </Layout>
  );
};

export default NotFound;
