import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle, ArrowRight, Building2, CheckCircle2, ClipboardList,
  Mail, MapPin, MapPinned, Pencil, Phone, ShieldCheck, UserRound,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { useMunicipalAuth } from "@/hooks/useMunicipalAuth";
import { useMunicipalReports } from "@/hooks/useMunicipalReports";
import { api } from "@/integrations/api/client";
import { toast } from "sonner";

interface InfoRowProps {
  icon: typeof Mail;
  label: string;
  value: string;
}

interface ProfileForm {
  full_name: string;
  phone: string;
  city: string;
  avatar_url: string;
}

function InfoRow({ icon: Icon, label, value }: InfoRowProps) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border/60 bg-background/50 p-3 dark:border-white/10 dark:bg-white/[0.03]">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
        <p className="truncate text-sm font-semibold">{value}</p>
      </div>
    </div>
  );
}

export default function MunicipalProfil() {
  const navigate = useNavigate();
  const { municipal, token, updateMunicipal } = useMunicipalAuth();
  const { reports } = useMunicipalReports();
  const initialProfile = useRef<ProfileForm>({
    full_name: municipal?.full_name ?? "",
    phone: municipal?.phone ?? "",
    city: municipal?.city ?? "",
    avatar_url: municipal?.avatar_url ?? "",
  });
  const [profile, setProfile] = useState<ProfileForm>(initialProfile.current);
  const [form, setForm] = useState<ProfileForm>(initialProfile.current);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!token) return;
    let active = true;
    api.getProfile(token)
      .then((data) => {
        if (!active) return;
        const next: ProfileForm = {
          full_name: data.full_name || initialProfile.current.full_name,
          phone: data.phone || "",
          city: data.city || initialProfile.current.city,
          avatar_url: data.avatar_url || "",
        };
        setProfile(next);
        setForm(next);
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, [token]);

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token) return;

    const full_name = form.full_name.trim() || "Administrateur municipal";
    const phone = form.phone.trim();
    const avatar_url = form.avatar_url.trim();

    setSaving(true);
    try {
      await api.updateProfile(token, {
        full_name,
        phone,
        city: profile.city,
        avatar_url,
      });
      const next = { ...form, full_name, phone, avatar_url };
      setProfile(next);
      updateMunicipal({
        full_name,
        phone,
        avatar_url: avatar_url || undefined,
      });
      setDialogOpen(false);
      toast.success("Profil mis à jour avec succès");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Impossible de mettre à jour le profil");
    } finally {
      setSaving(false);
    }
  };

  const mine = reports.filter((report) => String(report.claimedBy) === String(municipal?.id));
  const initials = (profile.full_name || municipal?.email || "?")
    .split(/[\s@]/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  const activity = [
    { label: "Signalements suivis", value: reports.length, icon: ClipboardList, tone: "bg-primary/10 text-primary" },
    { label: "Pris en charge par moi", value: mine.length, icon: UserRound, tone: "bg-info/10 text-info" },
    { label: "Résolus", value: reports.filter((report) => report.status === "resolved").length, icon: CheckCircle2, tone: "bg-success/10 text-success" },
    { label: "Contestés", value: reports.filter((report) => report.status === "rejected").length, icon: AlertTriangle, tone: "bg-destructive/10 text-destructive" },
  ];

  return (
    <div className="space-y-6">
      <ScrollReveal>
        <section className="relative overflow-hidden rounded-[28px] border border-border/60 bg-card/70 p-6 shadow-[0_14px_45px_rgba(15,23,42,0.06)] backdrop-blur-md dark:border-white/10 dark:bg-white/[0.04] md:p-8">
          <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-primary/15 blur-3xl" aria-hidden="true" />
          <div className="relative flex flex-wrap items-center justify-between gap-5">
            <div className="flex flex-wrap items-center gap-5">
              <Avatar className="h-20 w-20 border-4 border-background shadow-lift">
                {profile.avatar_url ? <AvatarImage src={profile.avatar_url} alt={profile.full_name || "Avatar"} /> : null}
                <AvatarFallback className="bg-primary/10 text-xl font-bold text-primary">{initials || <UserRound className="h-8 w-8" />}</AvatarFallback>
              </Avatar>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Espace municipal</p>
                <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight">Mon profil</h1>
                <p className="mt-2 text-sm text-muted-foreground">Informations de votre compte administrateur municipal.</p>
                <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Administrateur municipal
                </span>
              </div>
            </div>
            <Button className="rounded-full" onClick={() => navigate("/municipal/zone")}>
              <MapPinned className="h-4 w-4" aria-hidden="true" />
              Ma zone
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </section>
      </ScrollReveal>

      <div className="grid gap-6 lg:grid-cols-2">
        <ScrollReveal>
          <section className="cf-card p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="cf-section-title text-lg">Identité</h2>
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" className="rounded-full">
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    Modifier
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Modifier mon profil</DialogTitle>
                    <DialogDescription>Mettez à jour vos informations personnelles.</DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleSave} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="profile-name">Nom complet</Label>
                      <Input
                        id="profile-name"
                        value={form.full_name}
                        onChange={(event) => setForm({ ...form, full_name: event.target.value })}
                        placeholder="Votre nom complet"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="profile-phone">Téléphone</Label>
                      <Input
                        id="profile-phone"
                        value={form.phone}
                        onChange={(event) => setForm({ ...form, phone: event.target.value })}
                        placeholder="+229 00 00 00 00"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="profile-avatar">URL de l’avatar</Label>
                      <Input
                        id="profile-avatar"
                        value={form.avatar_url}
                        onChange={(event) => setForm({ ...form, avatar_url: event.target.value })}
                        placeholder="https://exemple.com/avatar.png"
                      />
                    </div>
                    <p className="rounded-xl bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
                      Votre commune ({profile.city || "non renseignée"}) est définie par le SuperAdmin et ne peut pas être modifiée ici.
                    </p>
                    <DialogFooter>
                      <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                        Annuler
                      </Button>
                      <Button type="submit" disabled={saving}>
                        {saving ? "Enregistrement..." : "Enregistrer"}
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
            <div className="mt-5 space-y-3">
              <InfoRow icon={UserRound} label="Nom complet" value={profile.full_name || "Administrateur municipal"} />
              <InfoRow icon={Mail} label="Adresse e-mail" value={municipal?.email || "—"} />
              <InfoRow icon={Phone} label="Téléphone" value={profile.phone || "Non renseigné"} />
              <InfoRow icon={MapPin} label="Commune" value={profile.city || "Non renseignée"} />
              <InfoRow icon={Building2} label="Rôle" value="Administrateur municipal" />
            </div>
          </section>
        </ScrollReveal>

        <ScrollReveal delay={0.08}>
          <section className="cf-card p-6">
            <h2 className="cf-section-title text-lg">Activité dans votre zone</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {activity.map((item) => (
                <div key={item.label} className="rounded-2xl border border-border/60 bg-background/50 p-4 dark:border-white/10 dark:bg-white/[0.03]">
                  <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.tone}`}>
                    <item.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <p className="mt-3 text-2xl font-extrabold tracking-tight">{item.value}</p>
                  <p className="text-xs text-muted-foreground">{item.label}</p>
                </div>
              ))}
            </div>
          </section>
        </ScrollReveal>
      </div>
    </div>
  );
}
