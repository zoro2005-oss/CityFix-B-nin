import { useState, type FormEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, Building2, LockKeyhole, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useMunicipalAuth } from "@/hooks/useMunicipalAuth";

interface LoginState {
  email?: string;
  from?: string;
}

export default function MunicipalLogin() {
  const location = useLocation();
  const state = (location.state as LoginState | null) ?? {};
  const { signIn, loading } = useMunicipalAuth();
  const [email, setEmail] = useState(state.email ?? "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    const result = await signIn(email.trim(), password);
    if (result.error) setError(result.error);
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 dark:opacity-100 opacity-0 bg-[radial-gradient(circle_at_20%_20%,hsl(var(--primary)/0.12),transparent_40%),radial-gradient(circle_at_80%_70%,hsl(var(--primary)/0.1),transparent_45%)]" />

      <div className="relative min-h-screen flex flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-md space-y-6">
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="cf-card flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Building2 className="h-7 w-7" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">CityFix</p>
              <h1 className="font-display text-3xl font-bold">Espace Municipal</h1>
              <p className="mt-1 text-sm text-muted-foreground">Gestion des signalements de votre commune</p>
            </div>
          </div>

          <Card className="cf-card">
            <CardHeader className="space-y-1">
              <CardTitle>Connexion administrateur</CardTitle>
              <CardDescription>Utilisez les identifiants fournis par la mairie.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="municipal-email">Adresse email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="municipal-email"
                      type="email"
                      placeholder="admin@mairie.fr"
                      className="pl-9"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      autoComplete="email"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="municipal-password">Mot de passe</Label>
                  <div className="relative">
                    <LockKeyhole className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="municipal-password"
                      type="password"
                      placeholder="Votre mot de passe"
                      className="pl-9"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      autoComplete="current-password"
                      required
                    />
                  </div>
                </div>

                {error && (
                  <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>
                )}

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Connexion..." : "Accéder à l'espace municipal"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="flex items-center justify-center gap-4 text-sm">
            <Link to="/" className="inline-flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground">
              <ArrowLeft className="h-4 w-4" />
              Accueil
            </Link>
            <span className="text-border">•</span>
            <Link to="/superadmin/login" className="text-muted-foreground transition-colors hover:text-foreground">
              Espace superadmin
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
