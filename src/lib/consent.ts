export const CONSENT_KEY = "cityfix-cookie-consent";
export const CONSENT_EVENT = "cityfix:consentchange";

export interface CookieConsent {
  analytics: boolean;
}

export function readConsent(): CookieConsent | null {
  try {
    const raw = window.localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CookieConsent>;
    return typeof parsed.analytics === "boolean" ? { analytics: parsed.analytics } : null;
  } catch {
    return null;
  }
}

export function writeConsent(consent: CookieConsent): void {
  window.localStorage.setItem(CONSENT_KEY, JSON.stringify(consent));
  window.dispatchEvent(new CustomEvent<CookieConsent | null>(CONSENT_EVENT, { detail: consent }));
}

export function openConsentSettings(): void {
  window.dispatchEvent(new CustomEvent<CookieConsent | null>(CONSENT_EVENT, { detail: null }));
}
