import { useEffect, useState, type FormEvent } from "react";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/integrations/api/client";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";
import type { Report } from "@/types/report";
import {
  CalendarDays,
  CheckCircle2,
  Edit3,
  FileText,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { toast } from "sonner";

interface ProfileData {
  id?: string;
  email?: string;
  full_name?: string | null;
  phone?: string | null;
  city?: string | null;
  avatar_url?: string | null;
  imageUrl?: string | null;
  category?: string | null;
  roles?: Array<{ role?: string; city?: string | null }>;
}

type ActivityReport = Pick<Report, "id" | "title" | "status"> & {
  createdAt?: string | Date;
  created_at?: string;
};

const initials = (name: string, email: string) => {
  const source = name.trim() || email;
  const parts = source.split(/[\s@._-]+/).filter(Boolean);
  return (parts[0]?.[0] || "U").toUpperCase() + (parts[1]?.[0] || "").toUpperCase();
};

export default function MonProfil() {
  const { user, token, updateUser } = useCitizenAuth();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [reports, setReports] = useState<ActivityReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ full_name: "", phone: "", city: "", avatar_url: "" });

  useEffect(() => {
    if (!token || !user) {
      setLoading(false);
      return;
    }

    let active = true;
    const load = async () => {
      try {
        const data = (await api.getProfile(token)) as ProfileData;
        if (!active) return;
        setProfile(data);
        setForm({
          full_name: data.full_name || user.full_name || "",
          phone: data.phone || user.phone || "",
          city: data.city || user.city || "",
          avatar_url: data.avatar_url || user.avatar_url || "",
        });
      } catch {
        if (active) {
          setProfile(user);
          setForm({
            full_name: user.full_name || "",
            phone: user.phone || "",
            city: user.city || "",
            avatar_url: user.avatar_url || "",
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [token, user]);

  useEffect(() => {
    if (!token) return;

    let active = true;
    const loadActivity = async () => {
      try {
        const data = (await api.getMyReports(token)) as ActivityReport[];
        if (active) setReports(Array.isArray(data) ? data : []);
      } catch {
        if (active) setReports([]);
      }
    };

    void loadActivity();
    return () => {
      active = false;
    };
  }, [token]);

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    if (!token) return;

    const fullName = form.full_name.trim();
    if (!fullName) {
      toast.error("Le nom complet est obligatoire");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        full_name: fullName,
        phone: form.phone.trim(),
        city: form.city.trim(),
        avatar_url: form.avatar_url.trim(),
      };
      await api.updateProfile(token, payload);

      const nextProfile = { ...(profile || {}), ...payload };
      setProfile(nextProfile);
      updateUser(payload);
      setEditing(false);
      toast.success("Profil mis à jour avec succès");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Impossible de mettre à jour le profil");
    } finally {
      setSaving(false);
    }
  };

  const displayName = profile?.full_name || user?.full_name || user?.email || "Citoyen";
  const displayEmail = profile?.email || user?.email || "";
  const displayPhone = profile?.phone || user?.phone || "";
  const displayCity = profile?.city || user?.city || "";
  const avatarSrc = profile?.avatar_url || profile?.imageUrl || user?.avatar_url || undefined;
  const resolvedCount = reports.filter((report) => report.status === "resolved").length;
  const lastReportDate = reports[0]?.createdAt || reports[0]?.created_at;
  const lastReport = lastReportDate
    ? new Date(lastReportDate).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" })
    : "Aucun";

  if (loading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center gap-3 text-sm text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        Chargement du profil...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ScrollReveal>
        <section className="relative overflow-hidden rounded-[28px] border border-border/60 bg-card/70 p-6 shadow-[0_18px_55px_rgba(15,23,42,0.07)] backdrop-blur-md md:p-8">
          <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-primary/10 blur-3xl" aria-hidden="true" />
          <div className="relative flex flex-wrap items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <Avatar className="h-20 w-20 rounded-[24px] border-4 border-background shadow-lg">
                <AvatarImage src={avatarSrc} alt={displayName} />
                <AvatarFallback className="rounded-[20px] bg-primary text-xl font-bold text-primary-foreground">
                  {initials(displayName, displayEmail)}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Espace personnel</p>
                <h2 className="mt-1 font-display text-3xl font-black tracking-tight md:text-4xl">Mon profil</h2>
                <p className="mt-2 text-sm text-muted-foreground">Gérez vos informations personnelles et votre activité.</p>
              </div>
            </div>
            <Button
              className="gap-2 rounded-full"
              variant={editing ? "outline" : "default"}
              onClick={() => setEditing((value) => !value)}
            >
              {editing ? <X className="h-4 w-4" /> : <Edit3 className="h-4 w-4" />}
              {editing ? "Annuler" : "Modifier le profil"}
            </Button>
          </div>
        </section>
      </ScrollReveal>

      <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="space-y-6">
          <ScrollReveal>
            <section className="cf-card rounded-[24px] p-6 md:p-8">
              <h3 className="cf-section-title text-lg">Identité</h3>
              <div className="mt-5 flex items-center gap-4">
                <Avatar className="h-16 w-16 rounded-2xl">
                  <AvatarImage src={avatarSrc} alt={displayName} />
                  <AvatarFallback className="rounded-2xl bg-primary/10 text-primary">
                    {initials(displayName, displayEmail)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-bold">{displayName}</p>
                  <p className="text-sm text-muted-foreground">{displayEmail}</p>
                </div>
              </div>
              <div className="mt-6 space-y-3">
                <div className="flex items-center gap-3 rounded-2xl bg-muted/40 px-4 py-3">
                  <ShieldCheck className="h-4 w-4 text-success" aria-hidden="true" />
                  <span className="text-sm font-medium capitalize">{user?.role || "citizen"}</span>
                </div>
                <div className="flex items-center gap-3 rounded-2xl bg-muted/40 px-4 py-3">
                  <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span className="text-sm font-medium">{displayCity || "Ville non renseignée"}</span>
                </div>
              </div>
            </section>
          </ScrollReveal>

          <ScrollReveal delay={0.08}>
            <section className="cf-card rounded-[24px] p-6 md:p-8">
              <h3 className="cf-section-title text-lg">Activité</h3>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-border/70 bg-background/50 p-4">
                  <FileText className="h-5 w-5 text-primary" aria-hidden="true" />
                  <p className="mt-3 font-display text-2xl font-black">{reports.length}</p>
                  <p className="text-xs text-muted-foreground">Signalements</p>
                </div>
                <div className="rounded-2xl border border-border/70 bg-background/50 p-4">
                  <CheckCircle2 className="h-5 w-5 text-success" aria-hidden="true" />
                  <p className="mt-3 font-display text-2xl font-black">{resolvedCount}</p>
                  <p className="text-xs text-muted-foreground">Résolus</p>
                </div>
              </div>
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex items-center justify-between rounded-2xl bg-muted/40 px-4 py-3">
                  <span className="text-muted-foreground">Dernier signalement</span>
                  <span className="font-semibold">{lastReport}</span>
                </div>
                <div className="flex items-center justify-between rounded-2xl bg-muted/40 px-4 py-3">
                  <span className="text-muted-foreground">Statut du compte</span>
                  <span className="flex items-center gap-1.5 font-semibold text-success">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Actif
                  </span>
                </div>
              </div>
            </section>
          </ScrollReveal>
        </div>

        <ScrollReveal delay={0.12}>
          <section className="cf-card rounded-[24px] p-6 md:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <User className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display text-lg font-bold">Informations personnelles</h3>
                <p className="text-sm text-muted-foreground">Vos coordonnées principales</p>
              </div>
            </div>

            <form onSubmit={handleSave} className="mt-6 space-y-5">
              <div className="space-y-2">
                <Label htmlFor="profile-name">Nom complet</Label>
                <Input
                  id="profile-name"
                  value={form.full_name}
                  onChange={(event) => setForm({ ...form, full_name: event.target.value })}
                  readOnly={!editing}
                  className="rounded-xl read-only:border-transparent read-only:bg-muted/40"
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="profile-email">Email</Label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="profile-email"
                      value={displayEmail}
                      readOnly
                      className="rounded-xl border-transparent bg-muted/40 pl-10"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="profile-phone">Téléphone</Label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="profile-phone"
                      value={form.phone}
                      onChange={(event) => setForm({ ...form, phone: event.target.value })}
                      readOnly={!editing}
                      placeholder="Non renseigné"
                      className="rounded-xl pl-10 read-only:border-transparent read-only:bg-muted/40"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="profile-city">Ville</Label>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="profile-city"
                    value={form.city}
                    onChange={(event) => setForm({ ...form, city: event.target.value })}
                    readOnly={!editing}
                    placeholder="Non renseignée"
                    className="rounded-xl pl-10 read-only:border-transparent read-only:bg-muted/40"
                  />
                </div>
              </div>

              {editing && (
                <div className="space-y-2">
                  <Label htmlFor="profile-avatar">URL de la photo de profil</Label>
                  <Input
                    id="profile-avatar"
                    value={form.avatar_url}
                    onChange={(event) => setForm({ ...form, avatar_url: event.target.value })}
                    placeholder="https://exemple.fr/photo.jpg"
                    className="rounded-xl"
                  />
                  <p className="text-xs text-muted-foreground">Laissez vide pour conserver l’avatar actuel.</p>
                </div>
              )}

              {editing && (
                <div className="flex flex-col gap-3 sm:flex-row">
                  <Button type="submit" className="flex-1 gap-2 rounded-full" disabled={saving}>
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    Enregistrer les modifications
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="gap-2 rounded-full"
                    onClick={() => {
                      setEditing(false);
                      setForm({
                        full_name: profile?.full_name || user?.full_name || "",
                        phone: profile?.phone || user?.phone || "",
                        city: profile?.city || user?.city || "",
                        avatar_url: profile?.avatar_url || user?.avatar_url || "",
                      });
                    }}
                  >
                    Annuler
                  </Button>
                </div>
              )}
            </form>

            <div className="mt-6 flex items-center gap-3 rounded-2xl bg-primary/5 p-4 text-xs text-muted-foreground">
              <CalendarDays className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              Votre email et votre rôle sont gérés par l’administration et ne peuvent pas être modifiés ici.
            </div>
          </section>
        </ScrollReveal>
      </div>
    </div>
  );
}
