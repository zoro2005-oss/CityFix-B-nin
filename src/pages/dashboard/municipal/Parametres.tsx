import { useEffect, useState, type FormEvent } from "react";
import { useTheme } from "next-themes";
import {
  Bell, KeyRound, Loader2, LogOut, Moon, Palette,
  RotateCcw, ShieldCheck, Sun,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { useMunicipalAuth } from "@/hooks/useMunicipalAuth";
import { api } from "@/integrations/api/client";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const STORAGE_KEY = "cityfix-municipal-preferences";

interface Preferences {
  newReports: boolean;
  contested: boolean;
  weeklySummary: boolean;
}

const defaultPreferences: Preferences = {
  newReports: true,
  contested: true,
  weeklySummary: false,
};

function loadPreferences(): Preferences {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? { ...defaultPreferences, ...JSON.parse(stored) } : defaultPreferences;
  } catch {
    return defaultPreferences;
  }
}

export default function MunicipalParametres() {
  const { resolvedTheme, setTheme } = useTheme();
  const { municipal, token, signOut } = useMunicipalAuth();
  const [mounted, setMounted] = useState(false);
  const [preferences, setPreferences] = useState<Preferences>(loadPreferences);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [changingPassword, setChangingPassword] = useState(false);

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
  }, [preferences]);

  const isDark = mounted && resolvedTheme === "dark";
  const update = (key: keyof Preferences, value: boolean) =>
    setPreferences((current) => ({ ...current, [key]: value }));

  const handlePasswordSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token) return;

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error("Les nouveaux mots de passe ne correspondent pas");
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      toast.error("Le nouveau mot de passe doit contenir au moins 6 caractères");
      return;
    }

    setChangingPassword(true);
    try {
      await api.changePassword(token, passwordForm.currentPassword, passwordForm.newPassword);
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      toast.success("Mot de passe modifié avec succès");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Impossible de modifier le mot de passe");
    } finally {
      setChangingPassword(false);
    }
  };

  return (
    <div className="space-y-6">
      <ScrollReveal>
        <section className="relative overflow-hidden rounded-[28px] border border-border/60 bg-card/70 p-6 shadow-[0_14px_45px_rgba(15,23,42,0.06)] backdrop-blur-md dark:border-white/10 dark:bg-white/[0.04] md:p-8">
          <div className="absolute -right-16 -top-20 h-52 w-52 rounded-full bg-primary/10 blur-3xl" aria-hidden="true" />
          <div className="relative flex flex-wrap items-center justify-between gap-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Préférences du compte</p>
              <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight md:text-4xl">Paramètres</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Personnalisez l’affichage, les alertes et la sécurité de votre espace municipal.
              </p>
            </div>
            <span className="flex h-14 w-14 items-center justify-center rounded-[20px] bg-primary text-primary-foreground shadow-lg shadow-primary/20">
              <Palette className="h-7 w-7" aria-hidden="true" />
            </span>
          </div>
        </section>
      </ScrollReveal>

      <div className="grid gap-6 lg:grid-cols-2">
        <ScrollReveal>
          <section className="cf-card p-6">
            <h2 className="cf-section-title text-lg">Apparence</h2>
            <p className="mt-2 pl-3 text-sm text-muted-foreground">Choisissez le thème de l’application.</p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setTheme("light")}
                aria-pressed={mounted && !isDark}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border p-4 text-left transition-all",
                  mounted && !isDark ? "border-primary bg-primary/10" : "border-border/70 bg-background/40 hover:border-primary/40",
                )}
              >
                <Sun className="h-5 w-5 text-primary" aria-hidden="true" />
                <span className="text-sm font-semibold">Clair</span>
              </button>
              <button
                type="button"
                onClick={() => setTheme("dark")}
                aria-pressed={isDark}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border p-4 text-left transition-all",
                  isDark ? "border-primary bg-primary/10" : "border-border/70 bg-background/40 hover:border-primary/40",
                )}
              >
                <Moon className="h-5 w-5 text-primary" aria-hidden="true" />
                <span className="text-sm font-semibold">Sombre</span>
              </button>
            </div>
            <p className="mt-4 flex items-center gap-2 rounded-2xl bg-muted/40 px-4 py-3 text-xs text-muted-foreground">
              <ShieldCheck className="h-4 w-4 text-success" aria-hidden="true" />
              Votre choix est enregistré sur cet appareil.
            </p>
          </section>
        </ScrollReveal>

        <ScrollReveal delay={0.08}>
          <section className="cf-card p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="cf-section-title text-lg">Notifications</h2>
                <p className="mt-2 pl-3 text-sm text-muted-foreground">Choisissez les alertes à afficher.</p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="rounded-full"
                onClick={() => {
                  setPreferences(defaultPreferences);
                  toast.success("Préférences réinitialisées");
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Réinitialiser
              </Button>
            </div>
            <div className="mt-5 space-y-4">
              {([
                { key: "newReports", label: "Nouveaux signalements", detail: "Signalements confirmés dans votre zone" },
                { key: "contested", label: "Signalements contestés", detail: "Retour des citoyens sur un signalement résolu" },
                { key: "weeklySummary", label: "Résumé hebdomadaire", detail: "Synthèse de l’activité de votre commune" },
              ] as const).map((item) => (
                <div key={item.key} className="flex items-center justify-between gap-4 rounded-2xl border border-border/60 bg-background/50 p-4 dark:border-white/10 dark:bg-white/[0.03]">
                  <div>
                    <p className="text-sm font-semibold">{item.label}</p>
                    <p className="text-xs text-muted-foreground">{item.detail}</p>
                  </div>
                  <Switch
                    checked={preferences[item.key]}
                    onCheckedChange={(checked) => {
                      update(item.key, checked);
                      toast.success(`${item.label} ${checked ? "activées" : "désactivées"}`);
                    }}
                    aria-label={item.label}
                  />
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs text-muted-foreground">Modifications enregistrées automatiquement sur cet appareil.</p>
          </section>
        </ScrollReveal>
      </div>

      <ScrollReveal delay={0.16}>
        <section className="cf-card p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <KeyRound className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="cf-section-title text-lg">Sécurité</h2>
              <p className="mt-1 text-sm text-muted-foreground">Modifiez le mot de passe de votre compte municipal.</p>
            </div>
          </div>
          <form onSubmit={handlePasswordSubmit} className="mt-5 grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="current-password">Mot de passe actuel</Label>
              <Input
                id="current-password"
                type="password"
                autoComplete="current-password"
                value={passwordForm.currentPassword}
                onChange={(event) => setPasswordForm({ ...passwordForm, currentPassword: event.target.value })}
                placeholder="Mot de passe actuel"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-password">Nouveau mot de passe</Label>
              <Input
                id="new-password"
                type="password"
                autoComplete="new-password"
                value={passwordForm.newPassword}
                onChange={(event) => setPasswordForm({ ...passwordForm, newPassword: event.target.value })}
                placeholder="6 caractères minimum"
                minLength={6}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirmer le mot de passe</Label>
              <Input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                value={passwordForm.confirmPassword}
                onChange={(event) => setPasswordForm({ ...passwordForm, confirmPassword: event.target.value })}
                placeholder="Confirmer le nouveau mot de passe"
                minLength={6}
                required
              />
            </div>
            <div className="md:col-span-3">
              <Button type="submit" className="rounded-full" disabled={changingPassword}>
                {changingPassword ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                )}
                {changingPassword ? "Modification..." : "Modifier le mot de passe"}
              </Button>
            </div>
          </form>
        </section>
      </ScrollReveal>

      <ScrollReveal delay={0.2}>
        <section className="cf-card flex flex-wrap items-center justify-between gap-4 p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Bell className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold">{municipal?.full_name || "Admin municipal"}</p>
              <p className="text-xs text-muted-foreground">{municipal?.city || "Administration locale"}</p>
            </div>
          </div>
          <Button variant="outline" className="rounded-full" onClick={signOut}>
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Se déconnecter
          </Button>
        </section>
      </ScrollReveal>
    </div>
  );
}
