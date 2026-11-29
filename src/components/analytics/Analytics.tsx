import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { CONSENT_EVENT, readConsent } from "@/lib/consent";

declare global {
  interface Window {
    plausible?: (event: string, options?: { url?: string }) => void;
  }
}

export function Analytics() {
  const domain = import.meta.env.VITE_PLAUSIBLE_DOMAIN;
  const location = useLocation();
  const [analyticsEnabled, setAnalyticsEnabled] = useState(() => Boolean(readConsent()?.analytics));

  useEffect(() => {
    const sync = () => setAnalyticsEnabled(Boolean(readConsent()?.analytics));
    window.addEventListener(CONSENT_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(CONSENT_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    if (!domain || !analyticsEnabled) return;
    if (document.querySelector('script[data-plausible="true"]')) return;

    const script = document.createElement("script");
    script.src = "https://plausible.io/js/script.js";
    script.defer = true;
    script.dataset.plausible = "true";
    script.dataset.domain = domain;
    document.head.appendChild(script);
  }, [analyticsEnabled, domain]);

  useEffect(() => {
    if (!domain || !analyticsEnabled || typeof window.plausible !== "function") return;
    window.plausible("pageview", { url: `${window.location.origin}${location.pathname}${location.search}` });
  }, [analyticsEnabled, domain, location.pathname, location.search]);

  return null;
}
