import { Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { StatsCards } from "@/components/reports/StatsCards";
import { ReportCard } from "@/components/reports/ReportCard";
import { useReports } from "@/hooks/useReports";
import { MapPin, ArrowRight, Shield, Zap, BarChart3, Users, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.1, duration: 0.5 },
  }),
};

const features = [
  { icon: MapPin, title: "Signalement facile", description: "Prenez une photo, géolocalisez et signalez en quelques secondes." },
  { icon: Zap, title: "Traitement rapide", description: "Les autorités reçoivent les signalements en temps réel." },
  { icon: Shield, title: "Suivi transparent", description: "Suivez l'avancement de la résolution de chaque problème." },
  { icon: BarChart3, title: "Statistiques", description: "Analysez les données pour mieux comprendre votre ville." },
];

export default function Index() {
  const { data: reports = [] } = useReports();

  return (
    <Layout>
      {/* Hero */}
      <section className="relative overflow-hidden py-20 md:py-28">
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0}>
              <span className="inline-flex items-center gap-2 rounded-full border bg-card px-4 py-1.5 text-sm font-medium shadow-sm">
                <span className="h-2 w-2 rounded-full bg-success animate-pulse" />
                Plateforme active dans 12 villes
              </span>
            </motion.div>

            <motion.h1
              className="mt-6 font-display text-4xl font-extrabold tracking-tight md:text-6xl"
              initial="hidden" animate="visible" variants={fadeUp} custom={1}
            >
              Améliorons nos villes,{" "}
              <span className="text-gradient">ensemble</span>
            </motion.h1>

            <motion.p
              className="mt-4 text-lg text-muted-foreground md:text-xl"
              initial="hidden" animate="visible" variants={fadeUp} custom={2}
            >
              Signalez les problèmes urbains dans votre ville au Bénin.
              Routes, éclairage, déchets, eau — chaque signalement compte.
            </motion.p>

            <motion.div
              className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center"
              initial="hidden" animate="visible" variants={fadeUp} custom={3}
            >
              <Link to="/signaler">
                <Button size="lg" className="gap-2 text-base">
                  <MapPin className="h-5 w-5" />
                  Signaler un problème
                </Button>
              </Link>
              <Link to="/carte">
                <Button size="lg" variant="outline" className="gap-2 text-base">
                  Voir la carte
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="container -mt-4 mb-16">
        <StatsCards />
      </section>

      {/* Features */}
      <section className="container mb-20">
        <div className="mb-10 text-center">
          <h2 className="font-display text-3xl font-bold">Comment ça marche ?</h2>
          <p className="mt-2 text-muted-foreground">Une plateforme simple et efficace pour tous</p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              className="group rounded-2xl border bg-card p-6 transition-all hover:shadow-lg hover:border-primary/30"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              custom={i}
            >
              <div className="mb-4 inline-flex rounded-xl bg-primary/10 p-3">
                <f.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="mb-2 font-display text-lg font-semibold">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Recent reports */}
      <section className="container mb-20">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h2 className="font-display text-3xl font-bold">Signalements récents</h2>
            <p className="mt-1 text-muted-foreground">Les derniers problèmes signalés par les citoyens</p>
          </div>
          <Link to="/carte">
            <Button variant="ghost" className="gap-1">
              Voir tout <ChevronRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {reports.slice(0, 6).map((report) => (
            <ReportCard key={report.id} report={report} />
          ))}
          {reports.length === 0 && (
            <p className="col-span-full text-center text-muted-foreground py-8">
              Aucun signalement pour le moment. Soyez le premier à signaler !
            </p>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="container mb-20">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-secondary to-secondary/80 p-10 text-secondary-foreground md:p-16">
          <div className="relative z-10 mx-auto max-w-2xl text-center">
            <Users className="mx-auto mb-4 h-12 w-12 opacity-80" />
            <h2 className="font-display text-3xl font-bold md:text-4xl">
              Rejoignez le mouvement
            </h2>
            <p className="mt-3 text-secondary-foreground/80">
              Rejoignez les citoyens qui font confiance à CityFix Bénin pour améliorer leur cadre de vie.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Link to="/connexion">
                <Button size="lg" variant="outline" className="gap-2 border-secondary-foreground/30 text-secondary-foreground hover:bg-secondary-foreground/10">
                  Créer un compte gratuit
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
