import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { can } from "@/lib/auth/permissions";
import { createPaymentSchema, callbackUrl } from "@/lib/api/schemas";
import { matchesConditions } from "@/lib/routing/conditions";

const env = { ...process.env };
afterEach(() => { process.env = { ...env }; vi.unstubAllEnvs(); });

describe("rate limiter (memory store)", () => {
  beforeEach(() => vi.stubEnv("RATE_LIMIT_STORE", "memory"));
  it("allows `limit` requests per window, then blocks", async () => {
    const key = `t:${Math.random()}`;
    const results = [];
    for (let i = 0; i < 4; i++) results.push((await rateLimit(key, 3, 60_000)).ok);
    expect(results).toEqual([true, true, true, false]);
  });
  it("resets after the window", async () => {
    const key = `t:${Math.random()}`;
    await rateLimit(key, 1, 5);
    await new Promise((r) => setTimeout(r, 10));
    expect((await rateLimit(key, 1, 5)).ok).toBe(true);
  });
  it("fails open when the store is down", async () => {
    vi.stubEnv("RATE_LIMIT_STORE", "upstash");
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "http://127.0.0.1:1");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect((await rateLimit("x", 1, 1000)).ok).toBe(true);
    warn.mockRestore();
  });
});

describe("client IP", () => {
  it("never trusts the client-controlled left-most X-Forwarded-For entry", () => {
    vi.stubEnv("VERCEL", "");
    expect(clientIp(new Headers({ "x-forwarded-for": "6.6.6.6, 203.0.113.9" }))).toBe("203.0.113.9");
  });
  it("uses the platform header on Vercel", () => {
    vi.stubEnv("VERCEL", "1");
    expect(clientIp(new Headers({ "x-forwarded-for": "6.6.6.6", "x-vercel-forwarded-for": "198.51.100.7" }))).toBe("198.51.100.7");
  });
});

describe("permissions", () => {
  it("matches the documented role matrix", () => {
    expect(can("OWNER", "members:manage")).toBe(true);
    expect(can("ADMIN", "members:manage")).toBe(false);
    expect(can("ADMIN", "gateways:manage")).toBe(true);
    expect(can("DEVELOPER", "developers:manage")).toBe(true);
    expect(can("DEVELOPER", "gateways:manage")).toBe(false);
    expect(can("VIEWER", "payments:export")).toBe(false);
    expect(can("VIEWER", "view")).toBe(true);
  });
});

describe("API input validation", () => {
  const valid = { amount: 24900, method: "mada" };
  it("accepts a minimal valid payment", () => expect(createPaymentSchema.safeParse(valid).success).toBe(true));
  it.each([
    ["card data fields", { ...valid, card_number: "4111111111111111", cvv: "123" }],
    ["fractional halalas", { ...valid, amount: 10.5 }],
    ["below 1 SAR", { ...valid, amount: 99 }],
    ["unsupported currency", { ...valid, currency: "USD" }],
    ["unknown method", { ...valid, method: "cash" }],
    ["too many metadata keys", { ...valid, metadata: Object.fromEntries(Array.from({ length: 21 }, (_, i) => [`k${i}`, i])) }],
  ])("rejects %s", (_n, body) => expect(createPaymentSchema.safeParse(body).success).toBe(false));

  it("only allows http://localhost callbacks outside production", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("ALLOW_LOCALHOST_URLS", "");
    expect(callbackUrl.safeParse("http://localhost:3000/x").success).toBe(false);
    expect(callbackUrl.safeParse("http://shop.example.sa/x").success).toBe(false);
    expect(callbackUrl.safeParse("https://shop.example.sa/x").success).toBe(true);
    vi.stubEnv("NODE_ENV", "development");
    expect(callbackUrl.safeParse("http://localhost:3000/x").success).toBe(true);
  });
});

describe("rule conditions", () => {
  const p = { method: "MADA" as const, amount: 50000, currency: "SAR" };
  it("empty conditions match everything", () => expect(matchesConditions({}, p)).toBe(true));
  it("method, min, max and currency all apply", () => {
    expect(matchesConditions({ methods: ["VISA"] }, p)).toBe(false);
    expect(matchesConditions({ minAmount: 50001 }, p)).toBe(false);
    expect(matchesConditions({ maxAmount: 49999 }, p)).toBe(false);
    expect(matchesConditions({ methods: ["MADA"], minAmount: 50000, maxAmount: 50000, currency: "SAR" }, p)).toBe(true);
  });
});
