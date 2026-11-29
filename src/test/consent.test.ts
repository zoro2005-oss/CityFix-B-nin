import { beforeEach, describe, expect, it, vi } from "vitest";
import { CONSENT_EVENT, CONSENT_KEY, readConsent, writeConsent } from "@/lib/consent";

describe("consentement aux cookies", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("retourne null quand aucun choix n'a été enregistré", () => {
    expect(readConsent()).toBeNull();
  });

  it("enregistre le choix et émet un événement", () => {
    const listener = vi.fn();
    window.addEventListener(CONSENT_EVENT, listener);

    writeConsent({ analytics: true });

    expect(window.localStorage.getItem(CONSENT_KEY)).toBe('{"analytics":true}');
    expect(readConsent()).toEqual({ analytics: true });
    expect(listener).toHaveBeenCalledOnce();

    window.removeEventListener(CONSENT_EVENT, listener);
  });

  it("ignore une valeur corrompue", () => {
    window.localStorage.setItem(CONSENT_KEY, "pas-du-json");
    expect(readConsent()).toBeNull();
  });
});
