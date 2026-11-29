import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { CONSENT_EVENT, CONSENT_KEY, readConsent, writeConsent, type CookieConsent } from "@/lib/consent";

export function CookieBanner() {
  const [visible, setVisible] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [customize, setCustomize] = useState(false);

  useEffect(() => {
    setVisible(readConsent() === null);
    const sync = (event: Event) => {
      const detail = (event as CustomEvent<CookieConsent | null>).detail;
      setAnalytics(detail?.analytics ?? readConsent()?.analytics ?? false);
      setVisible(!readConsent() || !detail);
    };
    window.addEventListener(CONSENT_EVENT, sync);
    const onStorage = (event: StorageEvent) => {
      if (event.key === CONSENT_KEY) setVisible(!event.newValue);
    };
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(CONSENT_EVENT, sync);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  if (!visible) return null;

  const choose = (value: CookieConsent) => {
    writeConsent(value);
    setVisible(false);
  };

  return (
    <aside
      className="fixed inset-x-3 bottom-20 z-[60] mx-auto max-w-3xl rounded-2xl border border-border/70 bg-card p-5 text-card-foreground shadow-[0_18px_60px_rgba(5,10,20,0.28)] md:bottom-6"
      role="dialog"
      aria-modal="false"
      aria-labelledby="cookie-title"
    >
      <h2 id="cookie-title" className="font-display text-base font-bold">Votre vie privée</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Nous utilisons des cookies strictement nécessaires au fonctionnement du site. Avec votre accord, une mesure d'audience anonymisée nous aide à améliorer le service. Vous pouvez changer d'avis à tout moment.
      </p>

      {customize && (
        <label className="mt-4 flex items-center gap-3 rounded-xl border border-border/70 bg-muted/30 p-3 text-sm">
          <input
            type="checkbox"
            checked={analytics}
            onChange={(event) => setAnalytics(event.target.checked)}
            className="h-4 w-4 accent-[hsl(var(--primary))]"
          />
          <span>Mesure d'audience (Plausible, sans profilage)</span>
        </label>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <Button type="button" onClick={() => choose({ analytics: true })} className="rounded-full">
          Tout accepter
        </Button>
        <Button type="button" variant="outline" onClick={() => choose({ analytics: false })} className="rounded-full">
          Refuser
        </Button>
        {!customize ? (
          <Button type="button" variant="ghost" onClick={() => setCustomize(true)} className="rounded-full">
            Personnaliser
          </Button>
        ) : (
          <Button type="button" variant="ghost" onClick={() => choose({ analytics })} className="rounded-full">
            Enregistrer
          </Button>
        )}
        <Link to="/confidentialite" className="ml-auto self-center text-xs font-medium text-primary underline">
          Politique de confidentialité
        </Link>
      </div>
    </aside>
  );
}
