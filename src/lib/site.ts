export const SITE_NAME = "CityFix Bénin";
export const SITE_URL = (import.meta.env.VITE_SITE_URL || "https://cityfix-benin.com").replace(/\/$/, "");
export const SUPPORT_EMAIL = import.meta.env.VITE_SUPPORT_EMAIL || "contact@cityfix-benin.com";
export const SUPPORT_PHONE = import.meta.env.VITE_SUPPORT_PHONE || "";

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]", "0.0.0.0"]);

function setMetaAttribute(selector: string, attribute: string, value: string) {
  const element = document.head.querySelector<HTMLMetaElement | HTMLLinkElement>(selector);
  if (element) element.setAttribute(attribute, value);
}

export function enforceHttps(): void {
  if (!import.meta.env.PROD || typeof window === "undefined") return;
  const { protocol, hostname, host, pathname, search, hash } = window.location;
  if (protocol !== "http:" || LOCAL_HOSTS.has(hostname)) return;
  window.location.replace(`https://${host}${pathname}${search}${hash}`);
}

export function configureSiteMetadata(): void {
  if (typeof document === "undefined") return;

  setMetaAttribute('link[rel="canonical"]', "href", `${SITE_URL}/`);
  setMetaAttribute('meta[property="og:url"]', "content", `${SITE_URL}/`);
  setMetaAttribute('meta[property="og:image"]', "content", `${SITE_URL}/og-image.png`);
  setMetaAttribute('meta[name="twitter:image"]', "content", `${SITE_URL}/og-image.png`);

  const verificationCode = import.meta.env.VITE_GOOGLE_SITE_VERIFICATION;
  if (verificationCode && !document.querySelector('meta[name="google-site-verification"]')) {
    const meta = document.createElement("meta");
    meta.name = "google-site-verification";
    meta.content = verificationCode;
    document.head.appendChild(meta);
  }

  if (import.meta.env.PROD && !document.querySelector('meta[http-equiv="Content-Security-Policy"]')) {
    const meta = document.createElement("meta");
    meta.httpEquiv = "Content-Security-Policy";
    meta.content = "upgrade-insecure-requests";
    document.head.appendChild(meta);
  }
}
