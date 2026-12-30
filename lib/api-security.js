const ALLOWED_ORIGIN_HOSTS = new Set(["gosseye.dev", "www.gosseye.dev", "localhost", "127.0.0.1"]);
const RATE_BUCKETS = new Map();
const MAX_RATE_KEYS = 2000;

function getClientIp(req) {
  const fwd = req.headers?.["x-forwarded-for"];
  if (typeof fwd === "string" && fwd.trim()) {
    return fwd.split(",")[0].trim();
  }
  const realIp = req.headers?.["x-real-ip"];
  if (typeof realIp === "string" && realIp.trim()) {
    return realIp.trim();
  }
  return req.socket?.remoteAddress || "unknown";
}

function applyApiSecurityHeaders(res) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
}

function pruneBuckets(now) {
  if (RATE_BUCKETS.size <= MAX_RATE_KEYS) return;
  for (const [key, entry] of RATE_BUCKETS.entries()) {
    if (entry.resetAt <= now) {
      RATE_BUCKETS.delete(key);
    }
  }
  if (RATE_BUCKETS.size > MAX_RATE_KEYS) {
    const excess = RATE_BUCKETS.size - MAX_RATE_KEYS;
    let i = 0;
    for (const key of RATE_BUCKETS.keys()) {
      RATE_BUCKETS.delete(key);
      i += 1;
      if (i >= excess) break;
    }
  }
}

function checkRateLimit(req, res, { bucket, limit, windowMs }) {
  const now = Date.now();
  pruneBuckets(now);

  const ip = getClientIp(req);
  const key = `${bucket}:${ip}`;
  let entry = RATE_BUCKETS.get(key);

  if (!entry || entry.resetAt <= now) {
    entry = { count: 0, resetAt: now + windowMs };
  }

  entry.count += 1;
  RATE_BUCKETS.set(key, entry);

  const remaining = Math.max(0, limit - entry.count);
  res.setHeader("X-RateLimit-Limit", String(limit));
  res.setHeader("X-RateLimit-Remaining", String(remaining));

  if (entry.count > limit) {
    const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
    res.setHeader("Retry-After", String(retryAfterSec));
    res.status(429).json({ error: "Too many requests. Please try again later." });
    return false;
  }

  return true;
}

function isAllowedHost(hostname) {
  if (!hostname) return false;
  const lower = hostname.toLowerCase();
  if (ALLOWED_ORIGIN_HOSTS.has(lower)) return true;
  if (lower.endsWith(".vercel.app")) return true;
  return false;
}

function checkSameOrigin(req, res) {
  if (req.method !== "POST") return true;

  const secFetchSite = req.headers?.["sec-fetch-site"];
  if (typeof secFetchSite === "string" && secFetchSite.toLowerCase() === "cross-site") {
    res.status(403).json({ error: "Cross-site requests are not permitted." });
    return false;
  }

  const origin = req.headers?.origin;
  if (typeof origin === "string" && origin.trim()) {
    try {
      const parsed = new URL(origin);
      if (!isAllowedHost(parsed.hostname)) {
        res.status(403).json({ error: "Origin not permitted." });
        return false;
      }
    } catch {
      res.status(403).json({ error: "Invalid Origin header." });
      return false;
    }
  }

  return true;
}

function checkJsonBodySize(req, res, maxBytes) {
  if (req.method !== "POST") return true;

  const contentType = req.headers?.["content-type"];
  if (typeof contentType !== "string" || !contentType.toLowerCase().includes("application/json")) {
    res.status(415).json({ error: "Content-Type must be application/json." });
    return false;
  }

  const contentLength = Number(req.headers?.["content-length"]);
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    res.status(413).json({ error: "Request payload too large." });
    return false;
  }

  const rawSize =
    typeof req.body === "string"
      ? Buffer.byteLength(req.body, "utf8")
      : req.body && typeof req.body === "object"
        ? Buffer.byteLength(JSON.stringify(req.body), "utf8")
        : 0;

  if (rawSize > maxBytes) {
    res.status(413).json({ error: "Request payload too large." });
    return false;
  }

  return true;
}

function stripHeaderInjection(str) {
  if (typeof str !== "string") return "";
  return str.replace(/[\r\n\0]/g, " ").trim();
}

module.exports = {
  getClientIp,
  applyApiSecurityHeaders,
  checkRateLimit,
  checkSameOrigin,
  checkJsonBodySize,
  stripHeaderInjection
};
