import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MessageCircle, Mail, Phone, HelpCircle, Book, Video } from "lucide-react";

export default function AideSupport() {
  return (
    <div className="space-y-6">
      <ScrollReveal>
        <div>
          <h2 className="text-3xl font-display font-bold tracking-tight">Aide & Support</h2>
          <p className="text-muted-foreground mt-1">
            Besoin d'aide ? Nous sommes là pour vous
          </p>
        </div>
      </ScrollReveal>

      {/* Contact rapide */}
      <ScrollReveal>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5" />
              Contactez-nous
            </CardTitle>
            <CardDescription>
              Notre équipe est disponible pour vous aider
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-3">
            <Button variant="outline" className="gap-2">
              <Mail className="h-4 w-4" />
              Email
            </Button>
            <Button variant="outline" className="gap-2">
              <Phone className="h-4 w-4" />
              Téléphone
            </Button>
            <Button variant="outline" className="gap-2">
              <MessageCircle className="h-4 w-4" />
              Chat en direct
            </Button>
          </CardContent>
        </Card>
      </ScrollReveal>

      {/* FAQ */}
      <ScrollReveal delay={0.1}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HelpCircle className="h-5 w-5" />
              Questions Fréquentes
            </CardTitle>
            <CardDescription>
              Trouvez des réponses rapides aux questions courantes
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <details className="group">
                <summary className="flex justify-between items-center cursor-pointer list-none">
                  <span className="font-medium">Comment signaler un problème ?</span>
                  <span className="transition group-open:rotate-180">▼</span>
                </summary>
                <p className="text-muted-foreground mt-2 pl-4">
                  Cliquez sur le bouton "Signaler" dans la barre de navigation, remplissez le formulaire avec les détails du problème et soumettez-le.
                </p>
              </details>
              <div className="border-b" />
              <details className="group">
                <summary className="flex justify-between items-center cursor-pointer list-none">
                  <span className="font-medium">Comment suivre mes signalements ?</span>
                  <span className="transition group-open:rotate-180">▼</span>
                </summary>
                <p className="text-muted-foreground mt-2 pl-4">
                  Allez dans votre Dashboard puis cliquez sur "Mes Signalements" pour voir l'état d'avancement de chaque signalement.
                </p>
              </details>
              <div className="border-b" />
              <details className="group">
                <summary className="flex justify-between items-center cursor-pointer list-none">
                  <span className="font-medium">Qui peut voir mes signalements ?</span>
                  <span className="transition group-open:rotate-180">▼</span>
                </summary>
                <p className="text-muted-foreground mt-2 pl-4">
                  Vos signalements sont visibles par tous les utilisateurs de la plateforme. Vous pouvez modifier ce paramètre dans les réglages de confidentialité.
                </p>
              </details>
              <div className="border-b" />
              <details className="group">
                <summary className="flex justify-between items-center cursor-pointer list-none">
                  <span className="font-medium">Comment devenir dirigeant ?</span>
                  <span className="transition group-open:rotate-180">▼</span>
                </summary>
                <p className="text-muted-foreground mt-2 pl-4">
                  Rendez-vous sur la page de connexion, sélectionnez "Dirigeant" et remplissez le formulaire de demande. Votre demande sera examinée par un administrateur.
                </p>
              </details>
            </div>
          </CardContent>
        </Card>
      </ScrollReveal>

      {/* Guides */}
      <ScrollReveal delay={0.2}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Book className="h-5 w-5" />
              Guides et Tutoriels
            </CardTitle>
            <CardDescription>
              Apprenez à utiliser toutes les fonctionnalités
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div className="flex items-start gap-3 p-4 rounded-lg border bg-card hover:bg-accent/50 cursor-pointer transition-colors">
              <Video className="h-5 w-5 text-primary flex-shrink-0" />
              <div>
                <h4 className="font-medium mb-1">Premiers pas sur CityFix</h4>
                <p className="text-sm text-muted-foreground">
                  Découvrez comment fonctionne la plateforme
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4 rounded-lg border bg-card hover:bg-accent/50 cursor-pointer transition-colors">
              <Book className="h-5 w-5 text-primary flex-shrink-0" />
              <div>
                <h4 className="font-medium mb-1">Guide du citoyen engagé</h4>
                <p className="text-sm text-muted-foreground">
                  Comment faire des signalements efficaces
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </ScrollReveal>

      {/* Informations légales */}
      <ScrollReveal delay={0.3}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Badge variant="secondary">Info</Badge>
              Informations légales
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button variant="link" className="px-0 h-auto justify-start">
              Conditions d'utilisation
            </Button>
            <br />
            <Button variant="link" className="px-0 h-auto justify-start">
              Politique de confidentialité
            </Button>
            <br />
            <Button variant="link" className="px-0 h-auto justify-start">
              Mentions légales
            </Button>
          </CardContent>
        </Card>
      </ScrollReveal>
    </div>
  );
}
