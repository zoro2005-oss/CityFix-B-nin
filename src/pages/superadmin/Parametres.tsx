import { useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { SuperAdminLayout } from "@/components/superadmin/SuperAdminLayout";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/animations/ScrollReveal";
import { cn } from "@/lib/utils";
import {
  Bell,
  Database,
  Download,
  Globe2,
  Monitor,
  Moon,
  Palette,
  Save,
  Settings,
  Shield,
  ShieldCheck,
  Sun,
  Trash2,
  Upload,
  UserCog,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

function SettingsSection({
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
    <section className="cf-card relative overflow-hidden p-6">
      <div className="absolute -right-14 -top-16 h-40 w-40 rounded-full bg-primary/10 blur-3xl" aria-hidden="true" />
      <div className="relative flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="cf-section-title text-lg">{title}</h2>
          <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      <div className="relative mt-6 space-y-4">{children}</div>
    </section>
  );
}

function SettingRow({
  id,
  title,
  description,
  checked,
  onCheckedChange,
}: {
  id: string;
  title: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-border/60 bg-background/50 px-4 py-3">
      <div className="min-w-0 space-y-1">
        <Label htmlFor={id} className="text-sm font-semibold">{title}</Label>
        <p className="text-xs leading-relaxed text-muted-foreground">{description}</p>
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}

export default function SuperAdminParametres() {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();

  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [soundAlerts, setSoundAlerts] = useState(false);
  const [twoFactorAuth, setTwoFactorAuth] = useState(false);
  const [sessionTimeout, setSessionTimeout] = useState("30");
  const [language, setLanguage] = useState("fr");

  const handleSaveSettings = () => {
    toast.success("Paramètres enregistrés avec succès");
  };

  const handleClearCache = () => {
    toast.success("Cache vidé avec succès !");
  };

  const handleExportData = () => {
    toast.success("Exportation des données en cours...");
  };

  const handleImportData = () => {
    toast.info("Importation des données...");
  };

  const themeOptions = [
    { value: "light", label: "Clair", icon: Sun },
    { value: "dark", label: "Sombre", icon: Moon },
    { value: "system", label: "Système", icon: Monitor },
  ];

  return (
    <SuperAdminLayout
      title="Paramètres"
      subtitle="Gérez vos notifications, la sécurité de votre compte et l'apparence de l'interface."
      icon={Settings}
      eyebrow="Préférences du compte"
      showBackButton
      onBack={() => navigate("/superadmin/dashboard")}
      actions={
        <span className="inline-flex items-center gap-2 rounded-full border border-success/25 bg-success/10 px-4 py-2 text-xs font-semibold text-success">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          Espace sécurisé
        </span>
      }
    >
      <StaggerContainer className="grid gap-6 lg:grid-cols-2" staggerDelay={0.08}>
        <StaggerItem>
          <SettingsSection
            icon={Bell}
            title="Notifications"
            description="Choisissez comment être informé des activités de la plateforme."
          >
            <SettingRow
              id="email-notif"
              title="Notifications par email"
              description="Recevoir les informations importantes par email"
              checked={emailNotifications}
              onCheckedChange={setEmailNotifications}
            />
            <SettingRow
              id="push-notif"
              title="Notifications push"
              description="Afficher les alertes dans le navigateur"
              checked={pushNotifications}
              onCheckedChange={setPushNotifications}
            />
            <SettingRow
              id="sound-alerts"
              title="Alertes sonores"
              description="Jouer un son lors des nouvelles notifications"
              checked={soundAlerts}
              onCheckedChange={setSoundAlerts}
            />
          </SettingsSection>
        </StaggerItem>

        <StaggerItem>
          <SettingsSection
            icon={Shield}
            title="Sécurité"
            description="Protégez l'accès à votre espace super administrateur."
          >
            <SettingRow
              id="two-factor"
              title="Authentification à deux facteurs"
              description="Ajouter une couche de sécurité à votre compte"
              checked={twoFactorAuth}
              onCheckedChange={setTwoFactorAuth}
            />
            <div className="space-y-2">
              <Label htmlFor="session-timeout" className="text-sm font-semibold">Durée de session (minutes)</Label>
              <select
                id="session-timeout"
                value={sessionTimeout}
                onChange={(e) => setSessionTimeout(e.target.value)}
                className="h-11 w-full rounded-2xl border border-border/60 bg-background/60 px-4 text-sm text-foreground outline-none transition-colors hover:border-primary/30 focus:border-primary/50"
              >
                <option value="15">15 minutes</option>
                <option value="30">30 minutes</option>
                <option value="60">1 heure</option>
                <option value="120">2 heures</option>
                <option value="480">8 heures</option>
              </select>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={() => toast.info("Aucune session inactive détectée pour le moment.")}
              className="h-11 w-full gap-2 rounded-full border-border/60 text-foreground hover:bg-primary/10 hover:text-primary"
            >
              <UserCog className="h-4 w-4" aria-hidden="true" />
              Gérer les sessions actives
            </Button>
          </SettingsSection>
        </StaggerItem>

        <StaggerItem>
          <SettingsSection
            icon={Palette}
            title="Apparence"
            description="Personnalisez le thème et la langue de l'interface."
          >
            <div className="space-y-2">
              <Label className="text-sm font-semibold">Thème</Label>
              <div className="grid grid-cols-3 gap-2">
                {themeOptions.map(({ value, label, icon: Icon }) => {
                  const selected = theme === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        setTheme(value);
                        toast.success(`Thème ${label.toLowerCase()} activé`);
                      }}
                      className={cn(
                        "flex flex-col items-center gap-2 rounded-2xl border px-2 py-3 text-xs font-semibold transition-colors",
                        selected
                          ? "border-primary/40 bg-primary/10 text-primary"
                          : "border-border/60 bg-background/50 text-muted-foreground hover:border-primary/30 hover:text-foreground",
                      )}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="language" className="text-sm font-semibold">Langue</Label>
              <div className="relative">
                <Globe2 className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <select
                  id="language"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="h-11 w-full rounded-2xl border border-border/60 bg-background/60 pl-10 pr-4 text-sm text-foreground outline-none transition-colors hover:border-primary/30 focus:border-primary/50"
                >
                  <option value="fr">Français</option>
                  <option value="en">English</option>
                </select>
              </div>
            </div>
          </SettingsSection>
        </StaggerItem>

        <StaggerItem>
          <SettingsSection
            icon={Database}
            title="Gestion des données"
            description="Exportez, importez ou nettoyez les données de la plateforme."
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleExportData}
                className="h-11 gap-2 rounded-full border-border/60 text-foreground hover:bg-primary/10 hover:text-primary"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Exporter les données
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleImportData}
                className="h-11 gap-2 rounded-full border-border/60 text-foreground hover:bg-primary/10 hover:text-primary"
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                Importer les données
              </Button>
            </div>
            <Button
              type="button"
              variant="destructive"
              onClick={handleClearCache}
              className="h-11 w-full gap-2 rounded-full"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Vider le cache
            </Button>
          </SettingsSection>
        </StaggerItem>
      </StaggerContainer>

      <ScrollReveal>
        <section className="mt-6 flex flex-col gap-4 rounded-2xl border border-border/60 bg-card/70 p-4 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">
            Vos préférences sont appliquées immédiatement sur cet appareil.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate("/superadmin/dashboard")}
              className="h-11 rounded-full border-border/60 px-5"
            >
              Annuler
            </Button>
            <Button
              type="button"
              onClick={handleSaveSettings}
              className="h-11 gap-2 rounded-full px-6 font-semibold"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              Enregistrer les paramètres
            </Button>
          </div>
        </section>
      </ScrollReveal>
    </SuperAdminLayout>
  );
}
