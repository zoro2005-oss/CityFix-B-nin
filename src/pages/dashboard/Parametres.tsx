import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { api } from "@/integrations/api/client";
import { CITIES_LIST } from "@/data/beninCities";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";
import { CITIZEN_STORAGE } from "@/lib/storageKeys";
import { useTheme } from "next-themes";
import {
  Bell,
  BellRing,
  CalendarCheck,
  Eye,
  EyeOff,
  Globe2,
  Loader2,
  LockKeyhole,
  LogOut,
  MapPin,
  Moon,
  Palette,
  Save,
  ShieldCheck,
  Sun,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

interface CitizenPreferences {
  emailNotifications: boolean;
  pushNotifications: boolean;
  followUpReminders: boolean;
  publicProfile: boolean;
  showReports: boolean;
  language: "fr" | "en";
}

const DEFAULT_PREFERENCES: CitizenPreferences = {
  emailNotifications: true,
  pushNotifications: true,
  followUpReminders: false,
  publicProfile: false,
  showReports: true,
  language: "fr",
};

const loadPreferences = (): CitizenPreferences => {
  try {
    const stored = localStorage.getItem(CITIZEN_STORAGE.PREFERENCES);
    return stored ? { ...DEFAULT_PREFERENCES, ...JSON.parse(stored) } : DEFAULT_PREFERENCES;
  } catch {
    return DEFAULT_PREFERENCES;
  }
};

function SettingsCard({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="cf-card rounded-[24px] p-6 md:p-8">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h3 className="font-display text-lg font-bold">{title}</h3>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      <div className="mt-6 space-y-4">{children}</div>
    </section>
  );
}

function PreferenceRow({
  id,
  icon: Icon,
  title,
  description,
  checked,
  onCheckedChange,
}: {
  id: string;
  icon: LucideIcon;
  title: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-2xl border border-border/70 bg-background/40 p-4">
      <div className="flex gap-3">
        <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <div>
          <Label htmlFor={id} className="cursor-pointer">
            {title}
          </Label>
          <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}

export default function Parametres() {
  const { user, token, signOut, updateUser } = useCitizenAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [preferences, setPreferences] = useState<CitizenPreferences>(loadPreferences);
  const [showPasswords, setShowPasswords] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [savingCity, setSavingCity] = useState(false);
  const [selectedCity, setSelectedCity] = useState(user?.city || CITIES_LIST[0] || "");
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    localStorage.setItem(CITIZEN_STORAGE.PREFERENCES, JSON.stringify(preferences));
    document.documentElement.lang = preferences.language;
  }, [preferences]);

  useEffect(() => {
    if (user?.city) setSelectedCity(user.city);
  }, [user?.city]);

  const isDark = mounted && resolvedTheme === "dark";

  const updatePreference = <K extends keyof CitizenPreferences>(key: K, value: CitizenPreferences[K]) => {
    setPreferences((current) => ({ ...current, [key]: value }));
  };

  const handlePushChange = async (checked: boolean) => {
    if (checked && "Notification" in window && Notification.permission === "default") {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        toast.error("Autorisation de notification refusée par le navigateur");
        return;
      }
    }
    updatePreference("pushNotifications", checked);
  };

  const handlePasswordSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!token) return;

    if (passwordForm.newPassword.length < 8) {
      toast.error("Le nouveau mot de passe doit contenir au moins 8 caractères");
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error("Les mots de passe ne correspondent pas");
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

  const handleCitySave = async () => {
    if (!token || !user || !selectedCity || selectedCity === user.city) return;

    setSavingCity(true);
    try {
      await api.updateProfile(token, {
        full_name: user.full_name || "",
        phone: user.phone || "",
        city: selectedCity,
        avatar_url: user.avatar_url || "",
      });
      updateUser({ city: selectedCity });
      toast.success("Ville mise à jour avec succès");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Impossible de mettre à jour la ville");
    } finally {
      setSavingCity(false);
    }
  };

  return (
    <div className="space-y-6">
      <ScrollReveal>
        <section className="relative overflow-hidden rounded-[28px] border border-border/60 bg-card/70 p-6 shadow-[0_18px_55px_rgba(15,23,42,0.07)] backdrop-blur-md md:p-8">
          <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-primary/10 blur-3xl" aria-hidden="true" />
          <div className="relative flex flex-wrap items-center justify-between gap-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Préférences du compte</p>
              <h2 className="mt-1 font-display text-3xl font-black tracking-tight md:text-4xl">Paramètres</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Personnalisez l’application, votre confidentialité et la sécurité de votre compte.
              </p>
            </div>
            <span className="flex h-16 w-16 items-center justify-center rounded-[22px] bg-primary text-primary-foreground shadow-lg shadow-primary/20">
              <Palette className="h-8 w-8" aria-hidden="true" />
            </span>
          </div>
        </section>
      </ScrollReveal>

      <div className="grid gap-6 lg:grid-cols-2">
        <ScrollReveal>
          <SettingsCard icon={Palette} title="Apparence" description="Choisissez le thème de l’application">
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setTheme("light")}
                className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition-all ${
                  mounted && !isDark ? "border-primary bg-primary/10" : "border-border/70 bg-background/40 hover:border-primary/40"
                }`}
              >
                <Sun className="h-5 w-5 text-primary" aria-hidden="true" />
                <span className="text-sm font-semibold">Clair</span>
              </button>
              <button
                type="button"
                onClick={() => setTheme("dark")}
                className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition-all ${
                  isDark ? "border-primary bg-primary/10" : "border-border/70 bg-background/40 hover:border-primary/40"
                }`}
              >
                <Moon className="h-5 w-5 text-primary" aria-hidden="true" />
                <span className="text-sm font-semibold">Sombre</span>
              </button>
            </div>
            <div className="flex items-center gap-2 rounded-2xl bg-muted/40 px-4 py-3 text-xs text-muted-foreground">
              <ShieldCheck className="h-4 w-4 text-success" aria-hidden="true" />
              Votre choix est enregistré sur cet appareil.
            </div>
          </SettingsCard>
        </ScrollReveal>

        <ScrollReveal delay={0.08}>
          <SettingsCard icon={Bell} title="Notifications" description="Choisissez comment être informé">
            <PreferenceRow
              id="pref-email"
              icon={Bell}
              title="Notifications par email"
              description="Recevez les mises à jour de vos signalements"
              checked={preferences.emailNotifications}
              onCheckedChange={(checked) => updatePreference("emailNotifications", checked)}
            />
            <PreferenceRow
              id="pref-push"
              icon={BellRing}
              title="Notifications navigateur"
              description="Alertes en temps réel sur cet appareil"
              checked={preferences.pushNotifications}
              onCheckedChange={handlePushChange}
            />
            <PreferenceRow
              id="pref-followup"
              icon={CalendarCheck}
              title="Rappels de suivi"
              description="Un rappel après plusieurs jours sans nouvelle"
              checked={preferences.followUpReminders}
              onCheckedChange={(checked) => updatePreference("followUpReminders", checked)}
            />
          </SettingsCard>
        </ScrollReveal>

        <ScrollReveal delay={0.12}>
          <SettingsCard icon={ShieldCheck} title="Confidentialité" description="Contrôlez la visibilité de vos informations">
            <PreferenceRow
              id="pref-public"
              icon={Eye}
              title="Profil public"
              description="Rendre votre profil visible aux autres utilisateurs"
              checked={preferences.publicProfile}
              onCheckedChange={(checked) => updatePreference("publicProfile", checked)}
            />
            <PreferenceRow
              id="pref-reports"
              icon={Eye}
              title="Afficher mes signalements"
              description="Montrer vos signalements dans la liste publique"
              checked={preferences.showReports}
              onCheckedChange={(checked) => updatePreference("showReports", checked)}
            />
          </SettingsCard>
        </ScrollReveal>

        <ScrollReveal delay={0.16}>
          <SettingsCard icon={Globe2} title="Langue et région" description="Adaptez l’application à votre localisation">
            <div className="space-y-2">
              <Label htmlFor="settings-language">Langue de l’interface</Label>
              <Select
                value={preferences.language}
                onValueChange={(value) => updatePreference("language", value as "fr" | "en")}
              >
                <SelectTrigger id="settings-language" className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="fr">Français</SelectItem>
                  <SelectItem value="en">English</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="settings-city">Ville</Label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Select value={selectedCity} onValueChange={setSelectedCity}>
                  <SelectTrigger id="settings-city" className="rounded-xl">
                    <SelectValue placeholder="Choisir une ville" />
                  </SelectTrigger>
                  <SelectContent>
                    {CITIES_LIST.map((city) => (
                      <SelectItem key={city} value={city}>
                        {city}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  type="button"
                  className="gap-2 rounded-full"
                  onClick={handleCitySave}
                  disabled={savingCity || !selectedCity || selectedCity === user?.city}
                >
                  {savingCity ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  Enregistrer
                </Button>
              </div>
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                Bénin
              </p>
            </div>
          </SettingsCard>
        </ScrollReveal>

        <ScrollReveal delay={0.2}>
          <SettingsCard icon={LockKeyhole} title="Sécurité" description="Protégez votre compte avec un mot de passe fort">
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div className="relative">
                <Label htmlFor="current-password">Mot de passe actuel</Label>
                <Input
                  id="current-password"
                  type={showPasswords ? "text" : "password"}
                  className="mt-2 rounded-xl pr-11"
                  value={passwordForm.currentPassword}
                  onChange={(event) => setPasswordForm({ ...passwordForm, currentPassword: event.target.value })}
                  required
                />
              </div>
              <div className="relative">
                <Label htmlFor="new-password">Nouveau mot de passe</Label>
                <Input
                  id="new-password"
                  type={showPasswords ? "text" : "password"}
                  className="mt-2 rounded-xl pr-11"
                  value={passwordForm.newPassword}
                  onChange={(event) => setPasswordForm({ ...passwordForm, newPassword: event.target.value })}
                  required
                />
              </div>
              <div className="relative">
                <Label htmlFor="confirm-password">Confirmer le mot de passe</Label>
                <Input
                  id="confirm-password"
                  type={showPasswords ? "text" : "password"}
                  className="mt-2 rounded-xl pr-11"
                  value={passwordForm.confirmPassword}
                  onChange={(event) => setPasswordForm({ ...passwordForm, confirmPassword: event.target.value })}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords((value) => !value)}
                  className="absolute right-3 top-9 text-muted-foreground transition-colors hover:text-primary"
                  aria-label={showPasswords ? "Masquer les mots de passe" : "Afficher les mots de passe"}
                >
                  {showPasswords ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <Button type="submit" className="w-full gap-2 rounded-full" disabled={changingPassword}>
                {changingPassword ? <Loader2 className="h-4 w-4 animate-spin" /> : <LockKeyhole className="h-4 w-4" />}
                Mettre à jour le mot de passe
              </Button>
            </form>
          </SettingsCard>
        </ScrollReveal>

        <ScrollReveal delay={0.24}>
          <SettingsCard icon={ShieldCheck} title="Session" description="Gérez votre session CityFix">
            <div className="rounded-2xl border border-border/70 bg-background/40 p-4">
              <p className="text-sm font-semibold">{user?.email || "Compte citoyen"}</p>
              <p className="mt-1 text-xs text-muted-foreground">Vous êtes connecté sur cet appareil.</p>
            </div>
            <Button variant="outline" className="w-full gap-2 rounded-full" onClick={signOut}>
              <LogOut className="h-4 w-4" />
              Se déconnecter
            </Button>
          </SettingsCard>
        </ScrollReveal>
      </div>
    </div>
  );
}
