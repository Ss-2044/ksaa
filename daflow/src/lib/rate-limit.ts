/**
 * Fixed-window rate limiter with pluggable storage:
 *   RATE_LIMIT_STORE=memory    single process (default in development)
 *   RATE_LIMIT_STORE=postgres  shared across instances via the existing database (default in production)
 *   RATE_LIMIT_STORE=upstash   Upstash Redis REST (UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN)
 * Fails open (allows the request) if the store is unreachable, so an outage of the limiter never takes the API down.
 */
export type RateResult = { ok: boolean; remaining: number; resetAt: number };
type Store = (key: string, limit: number, windowMs: number) => Promise<{ count: number; resetAt: number }>;

const mem = new Map<string, { count: number; resetAt: number }>();
const memoryStore: Store = async (key, _limit, windowMs) => {
  const now = Date.now();
  const e = mem.get(key);
  if (!e || e.resetAt <= now) {
    const fresh = { count: 1, resetAt: now + windowMs };
    mem.set(key, fresh);
    if (mem.size > 10_000) for (const [k, v] of mem) if (v.resetAt <= now) mem.delete(k);
    return fresh;
  }
  e.count++;
  return e;
};

const postgresStore: Store = async (key, _limit, windowMs) => {
  const { db } = await import("@/lib/db");
  // Single atomic upsert: resets the window when it has expired, otherwise increments
  const [row] = await db.$queryRaw<{ count: number; resetAt: Date }[]>`
    INSERT INTO "RateLimit" (key, count, "resetAt") VALUES (${key}, 1, now() + (${windowMs} * interval '1 millisecond'))
    ON CONFLICT (key) DO UPDATE SET
      count     = CASE WHEN "RateLimit"."resetAt" <= now() THEN 1 ELSE "RateLimit".count + 1 END,
      "resetAt" = CASE WHEN "RateLimit"."resetAt" <= now() THEN now() + (${windowMs} * interval '1 millisecond') ELSE "RateLimit"."resetAt" END
    RETURNING count, "resetAt"`;
  // Opportunistic cleanup of expired windows (~1% of calls)
  if (Math.random() < 0.01) await db.$executeRaw`DELETE FROM "RateLimit" WHERE "resetAt" < now() - interval '1 hour'`;
  return { count: row.count, resetAt: row.resetAt.getTime() };
};

const upstashStore: Store = async (key, _limit, windowMs) => {
  const res = await fetch(`${process.env.UPSTASH_REDIS_REST_URL}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.UPSTASH_REDIS_REST_TOKEN}` },
    body: JSON.stringify([["INCR", `rl:${key}`], ["PEXPIRE", `rl:${key}`, windowMs, "NX"], ["PTTL", `rl:${key}`]]),
    signal: AbortSignal.timeout(1_000),
  });
  const out = (await res.json()) as { result: number }[];
  return { count: out[0].result, resetAt: Date.now() + Math.max(0, out[2].result) };
};

function store(): Store {
  const kind = process.env.RATE_LIMIT_STORE ?? (process.env.NODE_ENV === "production" ? "postgres" : "memory");
  return kind === "postgres" ? postgresStore : kind === "upstash" ? upstashStore : memoryStore;
}

export async function rateLimit(key: string, limit: number, windowMs: number): Promise<RateResult> {
  try {
    const { count, resetAt } = await store()(key, limit, windowMs);
    return { ok: count <= limit, remaining: Math.max(0, limit - count), resetAt };
  } catch (e) {
    console.warn("rate limiter unavailable, failing open:", (e as Error).message);
    return { ok: true, remaining: limit, resetAt: Date.now() + windowMs };
  }
}

/**
 * Client IP for rate limiting & audit. Never trusts the left-most X-Forwarded-For entry (client-controlled):
 *  - on Vercel: x-vercel-forwarded-for / x-real-ip (set by the platform)
 *  - behind your own proxy: the right-most X-Forwarded-For entry (appended by the nearest proxy)
 */
export function clientIp(h: Headers): string {
  if (process.env.VERCEL) return h.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  const xff = h.get("x-forwarded-for");
  if (xff) return xff.split(",").at(-1)!.trim();
  return h.get("x-real-ip") || "unknown";
}
