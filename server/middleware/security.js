const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "0.0.0.0"]);

export function httpsRedirect(req, res, next) {
  const enforced = process.env.ENFORCE_HTTPS === "true" || process.env.NODE_ENV === "production";
  if (process.env.ENFORCE_HTTPS === "false" || !enforced) return next();
  if (req.secure) return next();

  const forwarded = req.headers["x-forwarded-proto"];
  const protocol = (Array.isArray(forwarded) ? forwarded[0] : forwarded || "").split(",")[0].trim();
  if (protocol === "https") return next();

  const host = req.headers.host;
  if (!host || LOCAL_HOSTS.has(host.split(":")[0])) return next();

  return res.redirect(301, `https://${host}${req.originalUrl}`);
}

export function securityHeaders(req, res, next) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=(self)");
  res.setHeader("Content-Security-Policy", "upgrade-insecure-requests");
  if (req.secure || req.headers["x-forwarded-proto"] === "https") {
    res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }
  next();
}

export function createRateLimit({ windowMs = 10 * 60 * 1000, max = 30, message = "Trop de requêtes, réessayez plus tard" } = {}) {
  const hits = new Map();

  return function rateLimit(req, res, next) {
    const now = Date.now();
    const key = req.ip || req.socket?.remoteAddress || "unknown";
    const entry = hits.get(key);

    if (!entry || entry.resetAt <= now) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    entry.count += 1;
    if (entry.count > max) {
      res.setHeader("Retry-After", Math.ceil((entry.resetAt - now) / 1000));
      return res.status(429).json({ error: message });
    }

    return next();
  };
}

export function honeypotGuard(req, res, next) {
  const value = req.body?.website ?? req.query?.website;
  if (typeof value === "string" && value.trim()) {
    return res.status(200).json({ success: true });
  }
  return next();
}
