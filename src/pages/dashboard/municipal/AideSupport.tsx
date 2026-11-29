import { useMemo, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight, BookOpen, ClipboardList, Mail, MapPinned,
  MessageCircle, Search, Send, Settings, ShieldCheck,
} from "lucide-react";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { useMunicipalAuth } from "@/hooks/useMunicipalAuth";
import { toast } from "sonner";

const SUPPORT_EMAIL = import.meta.env.VITE_SUPPORT_EMAIL || "contact@cityfix-benin.com";

const faq = [
  {
    question: "Comment prendre en charge un signalement ?",
    answer: "Rendez-vous dans « Ma zone » ou « Signalements à traiter », puis cliquez sur « Prendre en charge ». Le signalement passe en cours de traitement et vous seul pouvez le marquer comme résolu.",
  },
  {
    question: "Qu’est-ce qu’un signalement contesté ?",
    answer: "Un citoyen peut indiquer qu’un problème marqué comme résolu persiste. Le signalement réapparaît alors dans la section « Contestés par les citoyens » avec le motif indiqué.",
  },
  {
    question: "Comment retrouver un signalement précis ?",
    answer: "Utilisez la barre de recherche en haut de la page ou le filtre de « Ma zone » : les signalements de votre commune sont filtrés par titre, description, adresse ou catégorie.",
  },
  {
    question: "Où modifier le thème ou mes alertes ?",
    answer: "Ouvrez « Paramètres » depuis le menu de gauche. Vous y trouverez le choix du thème clair ou sombre, vos préférences de notification et la modification du mot de passe.",
  },
  {
    question: "Puis-je modifier ma commune de compétence ?",
    answer: "Non. Votre commune est définie par le SuperAdmin lors de la création de votre compte. Pour toute correction, contactez l’administration via le formulaire ci-dessous.",
  },
];

const contacts = [
  {
    icon: ClipboardList,
    title: "Traitement des signalements",
    detail: "Consultez la file de votre zone et suivez l’avancement de chaque dossier.",
    tone: "bg-primary/10 text-primary",
  },
  {
    icon: MapPinned,
    title: "Ma zone de compétence",
    detail: "Visualisez la répartition géographique des signalements suivis.",
    tone: "bg-info/10 text-info",
  },
  {
    icon: ShieldCheck,
    title: "Compte et sécurité",
    detail: "Gérez vos préférences, votre thème et votre mot de passe.",
    tone: "bg-success/10 text-success",
  },
];

export default function MunicipalAideSupport() {
  const navigate = useNavigate();
  const { municipal } = useMunicipalAuth();
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ subject: "", message: "" });

  const filteredFaq = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("fr-FR");
    if (!query) return faq;
    return faq.filter((item) =>
      `${item.question} ${item.answer}`.toLocaleLowerCase("fr-FR").includes(query)
    );
  }, [search]);

  const guides = [
    { icon: MapPinned, title: "Ma zone", description: "Filtrer et traiter les signalements de votre commune.", cta: "Ouvrir", to: "/municipal/zone" },
    { icon: ClipboardList, title: "Signalements", description: "Consulter tous les signalements suivis.", cta: "Consulter", to: "/municipal/signalements" },
    { icon: Settings, title: "Paramètres", description: "Thème, notifications et sécurité du compte.", cta: "Configurer", to: "/municipal/parametres" },
  ];

  const handleContactSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const subject = `[Espace municipal] ${form.subject.trim()}`;
    const body = [
      `Compte : ${municipal?.full_name || "Admin municipal"}`,
      `Email : ${municipal?.email || "—"}`,
      `Commune : ${municipal?.city || "—"}`,
      "",
      form.message.trim(),
    ].join("\n");
    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    toast.success("Votre messagerie va s’ouvrir avec le message pré-rempli");
  };

  return (
    <div className="space-y-6">
      <ScrollReveal>
        <section className="relative overflow-hidden rounded-[28px] border border-border/60 bg-card/70 p-6 shadow-[0_14px_45px_rgba(15,23,42,0.06)] backdrop-blur-md dark:border-white/10 dark:bg-white/[0.04] md:p-8">
          <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-primary/15 blur-3xl" aria-hidden="true" />
          <div className="relative flex flex-wrap items-center justify-between gap-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Besoin d’un coup de main ?</p>
              <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight md:text-4xl">Aide & support</h1>
              <p className="mt-2 max-w-xl text-sm text-muted-foreground">
                Les réponses aux questions les plus fréquentes sur la gestion des signalements municipaux.
              </p>
            </div>
            <span className="flex h-14 w-14 items-center justify-center rounded-[20px] bg-primary text-primary-foreground shadow-lg shadow-primary/20">
              <BookOpen className="h-7 w-7" aria-hidden="true" />
            </span>
          </div>
        </section>
      </ScrollReveal>

      <div className="grid gap-6 lg:grid-cols-3">
        {contacts.map((contact) => (
          <ScrollReveal key={contact.title}>
            <div className="cf-card h-full p-6">
              <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${contact.tone}`}>
                <contact.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-sm font-bold">{contact.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{contact.detail}</p>
            </div>
          </ScrollReveal>
        ))}
      </div>

      <ScrollReveal delay={0.08}>
        <section className="cf-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="cf-section-title text-lg">Questions fréquentes</h2>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Rechercher dans l’aide..."
                aria-label="Rechercher une question"
                className="h-10 rounded-full border-border/60 bg-background/60 pl-9 text-xs dark:border-white/10"
              />
            </div>
          </div>
          {filteredFaq.length > 0 ? (
            <Accordion type="single" collapsible className="mt-5">
              {filteredFaq.map((item, index) => (
                <AccordionItem key={item.question} value={`item-${index}`}>
                  <AccordionTrigger className="text-left text-sm font-semibold hover:text-primary">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                    {item.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          ) : (
            <p className="mt-5 rounded-2xl bg-muted/40 p-6 text-center text-sm text-muted-foreground">
              Aucune question ne correspond à « {search} ». Utilisez le formulaire ci-dessous pour nous écrire.
            </p>
          )}
        </section>
      </ScrollReveal>

      <ScrollReveal delay={0.12}>
        <section className="cf-card p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold">Accès rapides</h2>
              <p className="text-sm text-muted-foreground">Ouvrez directement la fonctionnalité dont vous avez besoin.</p>
            </div>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {guides.map((guide) => (
              <button
                key={guide.title}
                type="button"
                onClick={() => navigate(guide.to)}
                className="group flex flex-col items-start gap-3 rounded-2xl border border-border/60 bg-background/40 p-5 text-left transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_16px_40px_rgba(15,23,42,0.1)] dark:border-white/10 dark:bg-white/[0.03]"
              >
                <guide.icon className="h-5 w-5 text-primary" aria-hidden="true" />
                <div>
                  <p className="font-bold">{guide.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{guide.description}</p>
                </div>
                <span className="mt-auto flex items-center gap-1 text-xs font-semibold text-primary">
                  {guide.cta}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </button>
            ))}
          </div>
        </section>
      </ScrollReveal>

      <ScrollReveal delay={0.16}>
        <section className="cf-card p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold">Écrire au support</h2>
              <p className="text-sm text-muted-foreground">Votre messagerie s’ouvrira avec le message pré-rempli.</p>
            </div>
          </div>
          <form onSubmit={handleContactSubmit} className="mt-5 grid gap-4 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="support-subject">Sujet *</Label>
              <Input
                id="support-subject"
                value={form.subject}
                onChange={(event) => setForm({ ...form, subject: event.target.value })}
                placeholder="Objet de votre demande"
                className="rounded-xl"
                required
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="support-message">Message *</Label>
              <Textarea
                id="support-message"
                rows={5}
                value={form.message}
                onChange={(event) => setForm({ ...form, message: event.target.value })}
                placeholder="Expliquez votre demande..."
                className="rounded-2xl"
                required
              />
            </div>
            <div className="flex flex-wrap items-center gap-3 md:col-span-2">
              <Button type="submit" className="rounded-full">
                <Send className="h-4 w-4" aria-hidden="true" />
                Préparer le message
              </Button>
              <span className="inline-flex items-center gap-2 rounded-full border border-border/60 px-3 py-1.5 text-xs text-muted-foreground dark:border-white/10">
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                {SUPPORT_EMAIL}
              </span>
            </div>
          </form>
        </section>
      </ScrollReveal>
    </div>
  );
}
