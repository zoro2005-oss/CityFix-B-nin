import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";
import {
  ArrowRight,
  BookOpen,
  FileText,
  HelpCircle,
  LifeBuoy,
  Mail,
  MapPinned,
  MessageCircle,
  Phone,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

const SUPPORT_EMAIL = import.meta.env.VITE_SUPPORT_EMAIL || "contact@cityfix-benin.com";
const SUPPORT_PHONE = import.meta.env.VITE_SUPPORT_PHONE || "+229 00 00 00 00";

interface FaqItem {
  id: string;
  category: "Signalement" | "Compte" | "Plateforme";
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: "faq-1",
    category: "Signalement",
    question: "Comment signaler un problème ?",
    answer:
      "Cliquez sur « Signaler » dans la navigation, décrivez le problème, ajoutez une photo si possible puis situez-le sur la carte avant d’envoyer.",
  },
  {
    id: "faq-2",
    category: "Signalement",
    question: "Comment suivre l’avancement de mes signalements ?",
    answer:
      "Ouvrez votre Tableau de bord puis « Mes Signalements ». Chaque signalement affiche son statut et son historique de suivi.",
  },
  {
    id: "faq-3",
    category: "Signalement",
    question: "Pourquoi mon signalement a-t-il été rejeté ?",
    answer:
      "Un signalement peut être rejeté s’il manque d’informations ou s’il ne concerne pas le domaine public. Le motif est affiché sur le détail et vous pouvez corriger puis renvoyer le signalement.",
  },
  {
    id: "faq-4",
    category: "Compte",
    question: "Comment modifier mes informations personnelles ?",
    answer:
      "Rendez-vous dans Tableau de bord puis « Mon Profil ». Cliquez sur « Modifier le profil », corrigez les champs et enregistrez.",
  },
  {
    id: "faq-5",
    category: "Compte",
    question: "Comment changer mon mot de passe ?",
    answer:
      "Dans « Paramètres », section Sécurité, saisissez votre mot de passe actuel, le nouveau mot de passe et sa confirmation.",
  },
  {
    id: "faq-6",
    category: "Plateforme",
    question: "Qui peut voir mes signalements ?",
    answer:
      "Les signalements validés sont visibles publiquement pour informer la communauté. Vous pouvez ajuster vos préférences dans « Paramètres ».",
  },
];

const CHAT_PROMPTS: Array<{ label: string; answer: string }> = [
  {
    label: "Créer un signalement",
    answer: "Utilisez le bouton « Signaler » puis remplissez le formulaire. Une photo et une position GPS sont fortement recommandées.",
  },
  {
    label: "Suivre un signalement",
    answer: "Ouvrez « Mes Signalements » depuis votre tableau de bord pour voir le statut en temps réel.",
  },
  {
    label: "Modifier mon profil",
    answer: "Accédez à « Mon Profil », cliquez sur « Modifier le profil » puis enregistrez vos changements.",
  },
];

const LEGAL_CONTENT = {
  terms: {
    title: "Conditions d'utilisation",
    body: "CityFix Bénin permet aux citoyens de signaler des problèmes urbains et de suivre leur traitement par les autorités municipales. Les signalements doivent être exacts, respectueux et relatifs à l’espace public.",
  },
  privacy: {
    title: "Politique de confidentialité",
    body: "Vos informations de profil servent uniquement à la gestion de votre compte et de vos signalements. Vos préférences de confidentialité sont enregistrées sur votre appareil.",
  },
  legal: {
    title: "Mentions légales",
    body: "CityFix Bénin est une plateforme de participation citoyenne destinée aux collectivités et aux citoyens du Bénin.",
  },
} as const;

type LegalKey = keyof typeof LEGAL_CONTENT;

function SupportCard({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action: ReactNode;
}) {
  return (
    <div className="flex flex-col items-start gap-4 rounded-2xl border border-border/70 bg-background/40 p-5 transition-all hover:border-primary/40 hover:shadow-[0_12px_35px_rgba(15,23,42,0.08)]">
      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <div>
        <p className="font-bold">{title}</p>
        <p className="mt-1 text-xs text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  );
}

export default function AideSupport() {
  const navigate = useNavigate();
  const { user } = useCitizenAuth();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<"Tout" | FaqItem["category"]>("Tout");
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<Array<{ from: "bot" | "user"; text: string }>>([
    { from: "bot", text: "Bonjour, je suis l’assistant CityFix. Comment puis-je vous aider ?" },
  ]);
  const [legalOpen, setLegalOpen] = useState<LegalKey | null>(null);
  const [contactForm, setContactForm] = useState({
    name: user?.full_name || "",
    email: user?.email || "",
    subject: "",
    message: "",
  });

  const filteredFaq = useMemo(() => {
    const query = search.trim().toLowerCase();
    return FAQ_ITEMS.filter(
      (item) =>
        (category === "Tout" || item.category === category) &&
        (!query || `${item.question} ${item.answer}`.toLowerCase().includes(query)),
    );
  }, [category, search]);

  const handleContactSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!contactForm.subject.trim() || !contactForm.message.trim()) {
      toast.error("Renseignez le sujet et votre message");
      return;
    }

    const body = `Nom : ${contactForm.name || "Non renseigné"}\nEmail : ${contactForm.email || "Non renseigné"}\n\n${contactForm.message}`;
    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(contactForm.subject)}&body=${encodeURIComponent(body)}`;
    toast.success("Votre messagerie va s’ouvrir");
  };

  const sendChatMessage = (event?: FormEvent) => {
    event?.preventDefault();
    const question = chatInput.trim();
    if (!question) return;

    const normalized = question.toLowerCase();
    const answer =
      CHAT_PROMPTS.find((prompt) => normalized.includes(prompt.label.toLowerCase().split(" ")[0]))?.answer ||
      "Merci pour votre message. Consultez la FAQ ci-dessous ou écrivez-nous par email pour une réponse détaillée.";

    setChatMessages((current) => [
      ...current,
      { from: "user", text: question },
      { from: "bot", text: answer },
    ]);
    setChatInput("");
  };

  const guides = [
    {
      icon: MapPinned,
      title: "Faire un signalement",
      description: "Les étapes pour publier un problème urbain avec photo et localisation.",
      action: () => navigate("/signaler"),
      cta: "Ouvrir le formulaire",
    },
    {
      icon: FileText,
      title: "Suivre mes signalements",
      description: "Comprendre les statuts et consulter l’historique de vos demandes.",
      action: () => navigate("/mes-signalements"),
      cta: "Voir mes signalements",
    },
    {
      icon: ShieldCheck,
      title: "Gérer mon compte",
      description: "Modifier votre profil, vos préférences et votre mot de passe.",
      action: () => navigate("/dashboard", { state: { tab: "settings" } }),
      cta: "Ouvrir les paramètres",
    },
  ];

  const legalOpenContent = legalOpen ? LEGAL_CONTENT[legalOpen] : null;

  return (
    <div className="space-y-6">
      <ScrollReveal>
        <section className="relative overflow-hidden rounded-[28px] border border-border/60 bg-card/70 p-6 shadow-[0_18px_55px_rgba(15,23,42,0.07)] backdrop-blur-md md:p-8">
          <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-primary/10 blur-3xl" aria-hidden="true" />
          <div className="relative flex flex-wrap items-center justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Centre d’aide</p>
              <h2 className="mt-1 font-display text-3xl font-black tracking-tight md:text-4xl">Aide & Support</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Trouvez une réponse rapidement ou contactez l’équipe CityFix Bénin.
              </p>
            </div>
            <span className="flex h-16 w-16 items-center justify-center rounded-[22px] bg-primary text-primary-foreground shadow-lg shadow-primary/20">
              <LifeBuoy className="h-8 w-8" aria-hidden="true" />
            </span>
          </div>
        </section>
      </ScrollReveal>

      <ScrollReveal>
        <section className="cf-card rounded-[24px] p-6 md:p-8">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-display text-lg font-bold">Contact rapide</h3>
              <p className="text-sm text-muted-foreground">Choisissez le moyen qui vous convient</p>
            </div>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <SupportCard
              icon={Mail}
              title="Par email"
              description={SUPPORT_EMAIL}
              action={
                <Button variant="outline" className="w-full gap-2 rounded-full" asChild>
                  <a href={`mailto:${SUPPORT_EMAIL}`}>Écrire un email</a>
                </Button>
              }
            />
            <SupportCard
              icon={Phone}
              title="Par téléphone"
              description={SUPPORT_PHONE}
              action={
                <Button variant="outline" className="w-full gap-2 rounded-full" asChild>
                  <a href={`tel:${SUPPORT_PHONE.replace(/\s/g, "")}`}>Appeler</a>
                </Button>
              }
            />
            <SupportCard
              icon={Sparkles}
              title="Assistant rapide"
              description="Une réponse immédiate aux questions fréquentes"
              action={
                <Button variant="outline" className="w-full gap-2 rounded-full" onClick={() => setChatOpen(true)}>
                  <MessageCircle className="h-4 w-4" />
                  Démarrer le chat
                </Button>
              }
            />
          </div>
        </section>
      </ScrollReveal>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <ScrollReveal>
          <section className="cf-card rounded-[24px] p-6 md:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <HelpCircle className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display text-lg font-bold">Questions fréquentes</h3>
                <p className="text-sm text-muted-foreground">Les réponses aux demandes les plus courantes</p>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <Input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Rechercher dans la FAQ..."
                  className="rounded-full pl-10"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {(["Tout", "Signalement", "Compte", "Plateforme"] as const).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setCategory(item)}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                      category === item
                        ? "bg-primary text-primary-foreground shadow-[0_8px_24px_rgba(255,104,55,0.25)]"
                        : "border border-border/70 bg-background/50 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>

              {filteredFaq.length > 0 ? (
                <Accordion type="single" collapsible className="w-full">
                  {filteredFaq.map((item) => (
                    <AccordionItem key={item.id} value={item.id} className="border-b border-border/70 last:border-0">
                      <AccordionTrigger className="text-left text-sm font-semibold hover:no-underline">
                        <span className="flex items-center gap-3">
                          <Badge variant="secondary" className="shrink-0 rounded-full">
                            {item.category}
                          </Badge>
                          {item.question}
                        </span>
                      </AccordionTrigger>
                      <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                        {item.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              ) : (
                <p className="rounded-2xl bg-muted/40 p-6 text-center text-sm text-muted-foreground">
                  Aucune réponse trouvée. Essayez un autre mot-clé ou contactez-nous.
                </p>
              )}
            </div>
          </section>
        </ScrollReveal>

        <ScrollReveal delay={0.08}>
          <section className="cf-card rounded-[24px] p-6 md:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display text-lg font-bold">Écrire à l’équipe</h3>
                <p className="text-sm text-muted-foreground">Votre messagerie s’ouvrira avec le message pré-rempli</p>
              </div>
            </div>

            <form onSubmit={handleContactSubmit} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="support-name">Nom</Label>
                  <Input
                    id="support-name"
                    value={contactForm.name}
                    onChange={(event) => setContactForm({ ...contactForm, name: event.target.value })}
                    className="rounded-xl"
                    placeholder="Votre nom"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="support-email">Email</Label>
                  <Input
                    id="support-email"
                    type="email"
                    value={contactForm.email}
                    onChange={(event) => setContactForm({ ...contactForm, email: event.target.value })}
                    className="rounded-xl"
                    placeholder="vous@exemple.com"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="support-subject">Sujet *</Label>
                <Input
                  id="support-subject"
                  value={contactForm.subject}
                  onChange={(event) => setContactForm({ ...contactForm, subject: event.target.value })}
                  className="rounded-xl"
                  placeholder="Objet de votre demande"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="support-message">Message *</Label>
                <Textarea
                  id="support-message"
                  rows={5}
                  value={contactForm.message}
                  onChange={(event) => setContactForm({ ...contactForm, message: event.target.value })}
                  className="rounded-2xl"
                  placeholder="Expliquez votre demande..."
                  required
                />
              </div>
              <Button type="submit" className="w-full gap-2 rounded-full">
                <Send className="h-4 w-4" />
                Préparer le message
              </Button>
            </form>
          </section>
        </ScrollReveal>
      </div>

      <ScrollReveal delay={0.12}>
        <section className="cf-card rounded-[24px] p-6 md:p-8">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-display text-lg font-bold">Guides et tutoriels</h3>
              <p className="text-sm text-muted-foreground">Accédez directement aux fonctionnalités utiles</p>
            </div>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {guides.map((guide) => (
              <button
                key={guide.title}
                type="button"
                onClick={guide.action}
                className="group flex flex-col items-start gap-3 rounded-2xl border border-border/70 bg-background/40 p-5 text-left transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_16px_40px_rgba(15,23,42,0.1)]"
              >
                <guide.icon className="h-5 w-5 text-primary" aria-hidden="true" />
                <div>
                  <p className="font-bold">{guide.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{guide.description}</p>
                </div>
                <span className="mt-auto flex items-center gap-1 text-xs font-semibold text-primary">
                  {guide.cta}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </button>
            ))}
          </div>
        </section>
      </ScrollReveal>

      <ScrollReveal delay={0.16}>
        <section className="cf-card rounded-[24px] p-6 md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-lg font-bold">Informations légales</h3>
              <p className="mt-1 text-sm text-muted-foreground">Consultez les documents de la plateforme</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(LEGAL_CONTENT) as LegalKey[]).map((key) => (
                <Button key={key} variant="outline" className="rounded-full" onClick={() => setLegalOpen(key)}>
                  {LEGAL_CONTENT[key].title}
                </Button>
              ))}
            </div>
          </div>
        </section>
      </ScrollReveal>

      <Dialog open={chatOpen} onOpenChange={setChatOpen}>
        <DialogContent className="rounded-[24px]">
          <DialogHeader>
            <DialogTitle>Assistant CityFix</DialogTitle>
            <DialogDescription>Réponses immédiates aux questions les plus fréquentes.</DialogDescription>
          </DialogHeader>
          <div className="max-h-72 space-y-3 overflow-y-auto rounded-2xl bg-muted/30 p-4">
            {chatMessages.map((message, index) => (
              <div
                key={`${message.from}-${index}`}
                className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm ${
                  message.from === "bot"
                    ? "bg-background text-foreground"
                    : "ml-auto bg-primary text-primary-foreground"
                }`}
              >
                {message.text}
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {CHAT_PROMPTS.map((prompt) => (
              <Button
                key={prompt.label}
                variant="secondary"
                className="rounded-full"
                onClick={() =>
                  setChatMessages((current) => [
                    ...current,
                    { from: "user", text: prompt.label },
                    { from: "bot", text: prompt.answer },
                  ])
                }
              >
                {prompt.label}
              </Button>
            ))}
          </div>
          <form onSubmit={sendChatMessage} className="flex gap-2">
            <Input
              value={chatInput}
              onChange={(event) => setChatInput(event.target.value)}
              placeholder="Posez votre question..."
              className="rounded-full"
            />
            <Button type="submit" size="icon" className="shrink-0 rounded-full">
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!legalOpenContent} onOpenChange={(open) => !open && setLegalOpen(null)}>
        <DialogContent className="rounded-[24px]">
          <DialogHeader>
            <DialogTitle>{legalOpenContent?.title}</DialogTitle>
            <DialogDescription>Informations relatives à l’utilisation de CityFix Bénin.</DialogDescription>
          </DialogHeader>
          <p className="text-sm leading-relaxed text-muted-foreground">{legalOpenContent?.body}</p>
        </DialogContent>
      </Dialog>
    </div>
  );
}
