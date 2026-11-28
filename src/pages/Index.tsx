import { Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { StatsCards } from "@/components/reports/StatsCards";
import { ReportCard } from "@/components/reports/ReportCard";
import { HeroBanner } from "@/components/design/HeroBanner";
import { CTASection } from "@/components/design/CTASection";
import { SectionHeading } from "@/components/design/SectionHeading";
import { useReportsBackend } from "@/hooks/useReportsBackend";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/animations/ScrollReveal";
import { RotatingText } from "@/components/animations/RotatingText";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { MapPin, Shield, Zap, BarChart3, ChevronRight, Star, MessageSquare, ThumbsUp, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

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
    avatar: "MK",
    rating: 5,
    comment: "Grâce à CityFix, j'ai pu signaler un problème d'éclairage dans mon quartier. Résolu en 48h !"
  },
  {
    name: "Jean-Paul D.",
    location: "Porto-Novo",
    avatar: "JD",
    rating: 5,
    comment: "Une application vraiment utile pour améliorer notre cadre de vie. Je recommande !"
  },
  {
    name: "Amina S.",
    location: "Parakou",
    avatar: "AS",
    rating: 5,
    comment: "J'adore pouvoir suivre l'évolution des signalements. C'est transparent et efficace."
  }
];

const heroPhrases = [
  { text: "Améliorons nos villes, conjointement", accent: [3] },
  { text: "Ensemble, transformons notre quotidien", accent: [1] },
  { text: "Chaque signalement fait la différence", accent: [2, 3, 4] },
  { text: "Votre voix change la ville", accent: [2, 3, 4] },
];

export default function Index() {
  const { reports, loading } = useReportsBackend();

  // Afficher les signalements résolus (confirmés ou non par le citoyen)
  const recentReports = reports 
    ? [...reports]
        .filter(r => r.status === 'resolved')
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 6)
    : [];
  const heroImages = (reports || [])
    .filter((report) => Boolean(report.imageUrl))
    .slice(0, 3)
    .map((report) => report.imageUrl as string);

  return (
    <Layout>
      {/* Hero */}
      <section className="container pt-8">
        <HeroBanner
          title={<RotatingText texts={heroPhrases} interval={5000} />}
          subtitle="Signalez les problèmes urbains dans votre ville au Bénin. Routes, éclairage, déchets, eau — chaque signalement compte."
          primaryLabel="Signaler un problème"
          primaryTo="/signaler"
          secondaryLabel="Voir la carte"
          secondaryTo="/carte"
          images={heroImages}
        />
      </section>

      {/* Stats */}
      <section className="container mt-6 mb-16">
        <ScrollReveal direction="up">
          <StatsCards variant="home" />
        </ScrollReveal>
      </section>

      {/* Features */}
      <section className="container mb-20">
        <ScrollReveal className="mb-10" direction="right">
          <SectionHeading title="Comment ça marche ?" subtitle="Une plateforme simple et efficace pour tous" />
        </ScrollReveal>
        <StaggerContainer className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4" staggerDelay={0.1}>
          {features.map((f) => (
            <StaggerItem key={f.title}>
              <div className="cf-card cf-card-hover group h-full p-6">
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
        <ScrollReveal direction="left">
          <SectionHeading
            title="Signalements confirmés récents"
            subtitle="Validés par notre équipe · Les plus récents en premier"
            action={
              <Link to="/signalements">
                <Button variant="ghost" size="sm" className="rounded-full gap-1">
                  Voir tout <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
            }
          />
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
        <ScrollReveal direction="down">
          <CTASection />
        </ScrollReveal>
      </section>

      {/* Testimonials */}
      <section className="container mb-20">
        <ScrollReveal className="mb-10" direction="right">
          <SectionHeading title="Ce que disent nos utilisateurs" subtitle="Découvrez les retours d’expérience de la communauté CityFix" />
        </ScrollReveal>
        <StaggerContainer className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" staggerDelay={0.1}>
          {testimonials.map((testimonial, index) => (
            <StaggerItem key={index}>
              <motion.div 
                className="cf-card cf-card-hover h-full p-6"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <Avatar className="h-11 w-11">
                    <AvatarFallback className="bg-primary/10 font-semibold text-primary">{testimonial.avatar}</AvatarFallback>
                  </Avatar>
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
        <ScrollReveal className="mb-10" direction="up">
          <SectionHeading title="Questions fréquentes" subtitle="Tout ce que vous devez savoir sur CityFix Bénin" />
        </ScrollReveal>
        <div className="mx-auto max-w-3xl space-y-4">
          <StaggerContainer staggerDelay={0.1}>
            <StaggerItem>
              <div className="cf-card p-6">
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
              <div className="cf-card p-6">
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
              <div className="cf-card p-6">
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
