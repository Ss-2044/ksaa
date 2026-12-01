import { afterAll, describe, expect, it } from "vitest";
import { rateLimit } from "@/lib/rate-limit";
import { db } from "@/lib/db";

afterAll(async () => { await db.rateLimit.deleteMany({ where: { key: { startsWith: "itest:" } } }); await db.$disconnect(); });

describe("postgres rate limiter", () => {
  it("is atomic across concurrent callers (exactly `limit` allowed)", async () => {
    const key = `itest:${Date.now()}`;
    const results = await Promise.all(Array.from({ length: 40 }, () => rateLimit(key, 15, 60_000)));
    expect(results.filter((r) => r.ok)).toHaveLength(15);
  });
  it("starts a new window after expiry", async () => {
    const key = `itest:w:${Date.now()}`;
    await rateLimit(key, 1, 50);
    expect((await rateLimit(key, 1, 50)).ok).toBe(false);
    await new Promise((r) => setTimeout(r, 80));
    expect((await rateLimit(key, 1, 50)).ok).toBe(true);
  });
});
