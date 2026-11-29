import { useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useSuperAdminAuth } from "@/hooks/useSuperAdminAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AdminLoading } from "@/components/superadmin/SuperAdminUI";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  MapPin,
  Shield,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

function BrandPanel() {
  return (
    <aside className="relative hidden min-h-screen flex-col justify-between overflow-hidden bg-[radial-gradient(circle_at_top_left,hsl(var(--primary)/0.35),transparent_45%),linear-gradient(155deg,hsl(var(--secondary)),hsl(var(--background)))] p-10 text-foreground lg:flex xl:p-14">
      <div className="absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-primary/25 blur-3xl" aria-hidden="true" />
      <div className="absolute -right-20 top-1/3 h-80 w-80 rounded-full bg-info/25 blur-3xl" aria-hidden="true" />
      <div className="absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full border border-foreground/10" aria-hidden="true" />

      <div className="relative flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/30">
          <MapPin className="h-6 w-6" aria-hidden="true" />
        </span>
        <div>
          <p className="font-display text-lg font-extrabold tracking-tight">
            CityFix <span className="text-primary">Bénin</span>
          </p>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Espace super administration
          </p>
        </div>
      </div>

      <div className="relative max-w-xl space-y-7">
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Accès privilégié
        </span>
        <h2 className="font-display text-4xl font-extrabold leading-[1.1] tracking-tight xl:text-5xl">
          Pilotez <span className="text-gradient">CityFix Bénin</span> en toute confiance.
        </h2>
        <p className="max-w-lg text-base leading-relaxed text-muted-foreground">
          Supervisez les signalements, les agences de service et les administrateurs depuis un espace unique, pensé pour les décisions rapides.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-border/60 bg-card/60 p-4 backdrop-blur-sm">
            <ShieldCheck className="mb-3 h-5 w-5 text-primary" aria-hidden="true" />
            <p className="text-sm font-semibold">Portail sécurisé</p>
            <p className="mt-1 text-xs text-muted-foreground">Réservé aux super administrateurs</p>
          </div>
          <div className="rounded-2xl border border-border/60 bg-card/60 p-4 backdrop-blur-sm">
            <CheckCircle2 className="mb-3 h-5 w-5 text-success" aria-hidden="true" />
            <p className="text-sm font-semibold">Vue d'ensemble</p>
            <p className="mt-1 text-xs text-muted-foreground">Tous les indicateurs au même endroit</p>
          </div>
        </div>
      </div>

      <p className="relative text-xs text-muted-foreground">© 2026 CityFix Bénin · Administration centrale</p>
    </aside>
  );
}

function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-screen bg-background">
      <BrandPanel />
      <section className="relative flex w-full items-center justify-center overflow-hidden px-4 py-10 sm:px-8">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-primary/10 blur-3xl lg:hidden" aria-hidden="true" />
        <div className="absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-info/10 blur-3xl lg:hidden" aria-hidden="true" />
        <div className="relative w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
              <MapPin className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-lg font-bold">
                CityFix <span className="text-primary">Bénin</span>
              </p>
              <p className="text-xs text-muted-foreground">Super administration</p>
            </div>
          </div>
          {children}
        </div>
      </section>
    </main>
  );
}

export default function SuperAdminLogin() {
  const navigate = useNavigate();
  const { signIn, admin, loading } = useSuperAdminAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationErrors, setValidationErrors] = useState<{ email?: string; password?: string }>({});

  useEffect(() => {
    if (loading) return;
    if (admin) {
      navigate("/superadmin/dashboard", { replace: true });
    }
  }, [admin, loading, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const nextErrors: { email?: string; password?: string } = {};
    if (!email.trim()) {
      nextErrors.email = "L'adresse email est obligatoire.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Saisissez une adresse email valide.";
    }
    if (!password) {
      nextErrors.password = "Le mot de passe est obligatoire.";
    } else if (password.length < 6) {
      nextErrors.password = "Le mot de passe doit contenir au moins 6 caractères.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setValidationErrors(nextErrors);
      return;
    }
    setValidationErrors({});
    setIsSubmitting(true);

    try {
      const result = await signIn(email, password);

      if (result.error) {
        setError(result.error);
        toast.error(result.error);
      } else {
        toast.success("Connexion réussie");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erreur lors de la connexion");
      toast.error("Échec de la connexion");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return <AuthShell><AdminLoading label="Chargement de l'espace super admin..." /></AuthShell>;
  }

  if (admin) {
    return (
      <AuthShell>
        <div className="cf-card p-6 sm:p-8">
          <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-success/10 text-success">
            <ShieldCheck className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="text-center font-display text-2xl font-extrabold tracking-tight">Déjà connecté</h1>
          <p className="mt-2 text-center text-sm text-muted-foreground">
            Vous êtes connecté en tant que {admin.full_name || admin.email}
          </p>
          <Button
            type="button"
            onClick={() => navigate("/superadmin/dashboard")}
            className="mt-7 h-12 w-full gap-2 rounded-full font-semibold"
          >
            Accéder au dashboard
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <div className="cf-card p-6 sm:p-8">
        <div className="mb-7 flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
            <Shield className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Connexion sécurisée</p>
            <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight">Espace Super Admin</h1>
            <p className="mt-1 text-sm text-muted-foreground">Authentifiez-vous pour accéder au portail de supervision.</p>
          </div>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-5 rounded-2xl border-destructive/30 bg-destructive/10 text-destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="email" className="font-semibold">Email Super Admin</Label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input
                id="email"
                type="email"
                placeholder="admin@urbanbenin.bj"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (validationErrors.email) {
                    setValidationErrors((prev) => ({ ...prev, email: undefined }));
                  }
                }}
                disabled={isSubmitting}
                autoComplete="email"
                aria-invalid={Boolean(validationErrors.email)}
                className={`h-12 rounded-2xl border-border/70 bg-background/70 pl-10 ${validationErrors.email ? "border-destructive/60" : ""}`}
              />
            </div>
            {validationErrors.email && <p className="text-xs font-medium text-destructive">{validationErrors.email}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="font-semibold">Mot de passe</Label>
            <div className="relative">
              <LockKeyhole className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (validationErrors.password) {
                    setValidationErrors((prev) => ({ ...prev, password: undefined }));
                  }
                }}
                disabled={isSubmitting}
                autoComplete="current-password"
                aria-invalid={Boolean(validationErrors.password)}
                className={`h-12 rounded-2xl border-border/70 bg-background/70 pl-10 pr-12 ${validationErrors.password ? "border-destructive/60" : ""}`}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setShowPassword((visible) => !visible)}
                disabled={isSubmitting}
                aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                className="absolute right-1.5 top-1/2 h-9 w-9 -translate-y-1/2 rounded-full text-muted-foreground hover:bg-primary/10 hover:text-primary"
              >
                {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
              </Button>
            </div>
            {validationErrors.password && <p className="text-xs font-medium text-destructive">{validationErrors.password}</p>}
          </div>

          <Button
            type="submit"
            disabled={isSubmitting}
            className="h-12 w-full gap-2 rounded-full bg-primary font-semibold text-primary-foreground shadow-lg shadow-primary/20 hover:bg-primary/90"
          >
            {isSubmitting ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground" aria-hidden="true" />
                Connexion en cours...
              </>
            ) : (
              <>
                <Shield className="h-4 w-4" aria-hidden="true" />
                Se connecter en tant que Super Admin
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </Button>
        </form>

        <div className="mt-6 flex items-center gap-2 border-t border-border/60 pt-5 text-xs text-muted-foreground">
          <LockKeyhole className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          Accès réservé aux administrateurs principaux
        </div>
      </div>
    </AuthShell>
  );
}
