import { Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { StatsCards } from "@/components/reports/StatsCards";
import { ReportCard } from "@/components/reports/ReportCard";
import { useReportsBackend } from "@/hooks/useReportsBackend";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/animations/ScrollReveal";
import { RotatingText } from "@/components/animations/RotatingText";
import { MapPin, ArrowRight, Shield, Zap, BarChart3, Users, ChevronRight, Star, MessageSquare, ThumbsUp, Loader2 } from "lucide-react";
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

const testimonials = [
  {
    name: "Marie K.",
    location: "Cotonou",
    avatar: "👩",
    rating: 5,
    comment: "Grâce à CityFix, j'ai pu signaler un problème d'éclairage dans mon quartier. Résolu en 48h !"
  },
  {
    name: "Jean-Paul D.",
    location: "Porto-Novo",
    avatar: "👨",
    rating: 5,
    comment: "Une application vraiment utile pour améliorer notre cadre de vie. Je recommande !"
  },
  {
    name: "Amina S.",
    location: "Parakou",
    avatar: "👩‍💼",
    rating: 5,
    comment: "J'adore pouvoir suivre l'évolution des signalements. C'est transparent et efficace."
  }
];

export default function Index() {
  const { reports, loading } = useReportsBackend();

  // Filtrer UNIQUEMENT les signalements confirmés/résolus/en cours et trier par date décroissante
  // On exclut: pending, reported, rejected (pas encore validés ou refusés)
  const recentReports = reports 
    ? [...reports]
        .filter(r => 
          r.status === 'confirmed' ||    // Validé par SuperAdmin
          r.status === 'in_progress' ||  // En cours de traitement
          r.status === 'resolved'        // Résolu
        )
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 6) // Limiter à 6 signalements
    : [];
  
  console.log('🏠 HOME - Total reports:', reports?.length || 0);
  console.log('🏠 HOME - Validated reports (confirmed/in_progress/resolved):', recentReports.length);
  console.log('🏠 HOME - Reports to display on homepage:', recentReports);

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
              <RotatingText 
                texts={[
                  "unis",
                  "solidaires",
                  "collectivement",
                  "conjointement",
                  "groupés",
                  "main dans la main",
                  "tous ensemble",
                  "d'une seule voix"
                ]}
                interval={2000}
                className="text-gradient"
              />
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
        <ScrollReveal>
          <StatsCards />
        </ScrollReveal>
      </section>

      {/* Features */}
      <section className="container mb-20">
        <ScrollReveal className="mb-10 text-center">
          <h2 className="font-display text-3xl font-bold">Comment ça marche ?</h2>
          <p className="mt-2 text-muted-foreground">Une plateforme simple et efficace pour tous</p>
        </ScrollReveal>
        <StaggerContainer className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4" staggerDelay={0.1}>
          {features.map((f) => (
            <StaggerItem key={f.title}>
              <div className="group rounded-2xl border bg-card p-6 transition-all hover:shadow-lg hover:border-primary/30 h-full">
                <div className="mb-4 inline-flex rounded-xl bg-primary/10 p-3">
                  <f.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="mb-2 font-display text-lg font-semibold">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.description}</p>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </section>

      {/* Recent reports */}
      <section className="container mb-20">
        <ScrollReveal>
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h2 className="font-display text-3xl font-bold">Signalements confirmés récents</h2>
              <p className="mt-1 text-muted-foreground">Validés par notre équipe • Les plus récents en premier</p>
            </div>
            <Link to="/signalements">
              <Button variant="ghost" className="gap-1">
                Voir tout <ChevronRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </ScrollReveal>
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <StaggerContainer className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" staggerDelay={0.08}>
            {recentReports.map((report) => (
              <StaggerItem key={report.id}>
                <ReportCard report={report} />
              </StaggerItem>
            ))}
            {recentReports.length === 0 && (
              <div className="col-span-full text-center py-12">
                <p className="text-muted-foreground mb-2">
                  Aucun signalement confirmé pour le moment.
                </p>
                <p className="text-sm text-muted-foreground">
                  Les signalements apparaissent ici après validation par notre équipe.
                </p>
              </div>
            )}
          </StaggerContainer>
        )}
      </section>

      {/* CTA */}
      <section className="container mb-20">
        <ScrollReveal>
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
        </ScrollReveal>
      </section>

      {/* Testimonials */}
      <section className="container mb-20">
        <ScrollReveal className="mb-10 text-center">
          <h2 className="font-display text-3xl font-bold">Ce que disent nos utilisateurs</h2>
          <p className="mt-2 text-muted-foreground">Découvrez les retours d'expérience de la communauté CityFix</p>
        </ScrollReveal>
        <StaggerContainer className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" staggerDelay={0.1}>
          {testimonials.map((testimonial, index) => (
            <StaggerItem key={index}>
              <motion.div 
                className="rounded-2xl border bg-card p-6 transition-all hover:shadow-lg hover:border-primary/30 h-full"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-3xl">{testimonial.avatar}</span>
                  <div>
                    <h4 className="font-semibold">{testimonial.name}</h4>
                    <p className="text-sm text-muted-foreground">{testimonial.location}</p>
                  </div>
                </div>
                <div className="flex gap-1 mb-3">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-warning text-warning" />
                  ))}
                </div>
                <p className="text-sm text-muted-foreground italic">
                  "{testimonial.comment}"
                </p>
              </motion.div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </section>

      {/* FAQ */}
      <section className="container mb-20">
        <ScrollReveal className="mb-10 text-center">
          <h2 className="font-display text-3xl font-bold">Questions fréquentes</h2>
          <p className="mt-2 text-muted-foreground">Tout ce que vous devez savoir sur CityFix Bénin</p>
        </ScrollReveal>
        <div className="mx-auto max-w-3xl space-y-4">
          <StaggerContainer staggerDelay={0.1}>
            <StaggerItem>
              <div className="rounded-xl border bg-card p-6">
                <div className="flex items-start gap-3">
                  <MessageSquare className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <h3 className="font-semibold mb-2">Comment faire un signalement ?</h3>
                    <p className="text-sm text-muted-foreground">
                      Cliquez sur "Signaler un problème", prenez une photo, ajoutez une description et la localisation. 
                      Votre signalement sera envoyé aux autorités compétentes.
                    </p>
                  </div>
                </div>
              </div>
            </StaggerItem>
            <StaggerItem>
              <div className="rounded-xl border bg-card p-6">
                <div className="flex items-start gap-3">
                  <ThumbsUp className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <h3 className="font-semibold mb-2">Est-ce gratuit ?</h3>
                    <p className="text-sm text-muted-foreground">
                      Oui, CityFix Bénin est entièrement gratuit pour tous les citoyens. 
                      L'application est financée par les municipalités partenaires.
                    </p>
                  </div>
                </div>
              </div>
            </StaggerItem>
            <StaggerItem>
              <div className="rounded-xl border bg-card p-6">
                <div className="flex items-start gap-3">
                  <Shield className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <h3 className="font-semibold mb-2">Qui voit mes signalements ?</h3>
                    <p className="text-sm text-muted-foreground">
                      Vos signalements sont visibles par tous les utilisateurs et les autorités municipales. 
                      Vous pouvez suivre leur évolution en temps réel.
                    </p>
                  </div>
                </div>
              </div>
            </StaggerItem>
          </StaggerContainer>
        </div>
      </section>
    </Layout>
  );
}
