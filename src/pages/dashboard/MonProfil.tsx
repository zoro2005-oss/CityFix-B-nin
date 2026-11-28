import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";
import { User, Mail, Phone, MapPin, Calendar, Edit2 } from "lucide-react";

export default function MonProfil() {
  const { user } = useCitizenAuth();

  return (
    <div className="space-y-6">
      <ScrollReveal>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-display font-bold tracking-tight">Mon Profil</h2>
            <p className="text-muted-foreground mt-1">
              Gérez vos informations personnelles
            </p>
          </div>
          <Button size="sm" className="gap-2">
            <Edit2 className="h-4 w-4" />
            Modifier
          </Button>
        </div>
      </ScrollReveal>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Photo de profil */}
        <ScrollReveal>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Photo de profil
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center">
              <div className="h-32 w-32 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <User className="h-16 w-16 text-primary" />
              </div>
              <Button variant="outline" size="sm">
                Changer la photo
              </Button>
            </CardContent>
          </Card>
        </ScrollReveal>

        {/* Informations principales */}
        <ScrollReveal delay={0.1}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Informations personnelles
              </CardTitle>
              <CardDescription>
                Vos coordonnées principales
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Nom complet</Label>
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <Input value={user?.full_name || ''} readOnly />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <Input type="email" value={user?.email || ''} readOnly />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Téléphone</Label>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <Input value={user?.phone || 'Non renseigné'} readOnly />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Ville</Label>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <Input value={user?.city || 'Non renseignée'} readOnly />
                </div>
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>

        {/* Statistiques */}
        <ScrollReveal delay={0.2}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Activité
              </CardTitle>
              <CardDescription>
                Votre historique sur la plateforme
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <span className="text-sm text-muted-foreground">Membre depuis</span>
                <span className="font-medium">2024</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <span className="text-sm text-muted-foreground">Signalements</span>
                <span className="font-medium">0</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <span className="text-sm text-muted-foreground">Statut</span>
                <span className="font-medium text-green-600">Citoyen</span>
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>
      </div>
    </div>
  );
}
