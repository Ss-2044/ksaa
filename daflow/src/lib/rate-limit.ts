/**
 * Fixed-window in-memory rate limiter.
 * Good for a single instance / dev. On serverless (Vercel) swap the store for Redis (e.g. Upstash) — same interface.
 */
type Entry = { count: number; resetAt: number };
const store = new Map<string, Entry>();

export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const e = store.get(key);
  if (!e || e.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    if (store.size > 10_000) for (const [k, v] of store) if (v.resetAt <= now) store.delete(k);
    return { ok: true, remaining: limit - 1, resetAt: now + windowMs };
  }
  e.count++;
  return { ok: e.count <= limit, remaining: Math.max(0, limit - e.count), resetAt: e.resetAt };
}

export function clientIp(h: Headers): string {
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}
