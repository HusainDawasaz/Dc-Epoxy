/**
 * Best-effort in-memory sliding window rate limiter for serverless API routes.
 * Limits abusive bursts per IP on warm instances without requiring external Redis.
 */
const buckets = new Map();

export function checkRateLimit({ key, maxRequests = 10, windowMs = 60_000 }) {
  const now = Date.now();
  const entry = buckets.get(key) || [];
  const fresh = entry.filter((ts) => now - ts < windowMs);

  if (fresh.length >= maxRequests) {
    buckets.set(key, fresh);
    return { allowed: false, retryAfterSec: Math.ceil((windowMs - (now - fresh[0])) / 1000) };
  }

  fresh.push(now);
  buckets.set(key, fresh);

  // Prevent unbounded growth
  if (buckets.size > 2000) {
    for (const [k, v] of buckets.entries()) {
      if (!v.length || now - v[v.length - 1] > windowMs) {
        buckets.delete(k);
      }
    }
  }

  return { allowed: true };
}

export function isSameOriginRequest(request) {
  const origin = request.headers.get('origin');
  if (!origin) return true; // Non-browser / beacon requests without Origin
  try {
    const parsed = new URL(origin);
    const allowed = new Set(['www.dc-epoxy.com', 'dc-epoxy.com', 'localhost', '127.0.0.1']);
    if (allowed.has(parsed.hostname)) return true;
    const host = (request.headers.get('host') || '').split(':')[0];
    return Boolean(host && parsed.hostname === host);
  } catch {
    return false;
  }
}
