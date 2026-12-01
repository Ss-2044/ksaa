import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import type { ApiKey, Merchant } from "@prisma/client";
import { db } from "@/lib/db";
import { sha256 } from "@/lib/crypto";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export type ApiErrorType = "invalid_request" | "authentication_error" | "rate_limited" | "idempotency_error" | "not_found" | "gateway_error" | "api_error";

export function apiError(status: number, type: ApiErrorType, message: string, extra: Record<string, unknown> = {}, headers?: HeadersInit) {
  return NextResponse.json({ error: { type, message, ...extra } }, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

export const json = (body: unknown, status = 200, headers?: HeadersInit) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });

const KEY_RATE = { limit: 120, windowMs: 60_000 };

type Authed = { merchant: Merchant; key: ApiKey; headers: Record<string, string> };

/**
 * Authenticate `Authorization: Bearer dk_(test|live)_…`. Keys are looked up by SHA-256 hash only.
 * Returns either the merchant context or a ready-to-return error response.
 */
export async function authenticate(req: NextRequest): Promise<Authed | { error: NextResponse }> {
  const ip = clientIp(req.headers);
  // Pre-auth IP limit blunts key-guessing
  if (!(await rateLimit(`api-ip:${ip}`, 600, 60_000)).ok) return { error: apiError(429, "rate_limited", "Too many requests") };

  const m = /^Bearer\s+(dk_(?:test|live)_[A-Za-z0-9_-]{20,64})$/.exec(req.headers.get("authorization") ?? "");
  if (!m) return { error: apiError(401, "authentication_error", "Missing or malformed API key. Use: Authorization: Bearer dk_test_…") };

  const key = await db.apiKey.findUnique({ where: { hash: sha256(m[1]) }, include: { merchant: true } });
  if (!key || key.revokedAt) return { error: apiError(401, "authentication_error", "Invalid or revoked API key") };

  const rl = await rateLimit(`api-key:${key.id}`, KEY_RATE.limit, KEY_RATE.windowMs);
  const headers = {
    "X-RateLimit-Limit": String(KEY_RATE.limit),
    "X-RateLimit-Remaining": String(rl.remaining),
    "X-RateLimit-Reset": String(Math.ceil(rl.resetAt / 1000)),
  };
  if (!rl.ok) return { error: apiError(429, "rate_limited", "Rate limit exceeded", {}, { ...headers, "Retry-After": String(Math.ceil((rl.resetAt - Date.now()) / 1000)) }) };

  // Throttle lastUsedAt writes to once a minute per key
  if (!key.lastUsedAt || Date.now() - key.lastUsedAt.getTime() > 60_000) {
    await db.apiKey.update({ where: { id: key.id }, data: { lastUsedAt: new Date() } });
  }
  const { merchant, ...k } = key;
  return { merchant, key: k as ApiKey, headers };
}

/** Read a JSON body with a size cap. */
export async function readJson(req: NextRequest, maxBytes = 16_384): Promise<{ ok: true; body: unknown } | { ok: false; res: NextResponse }> {
  if (!req.headers.get("content-type")?.includes("application/json")) {
    return { ok: false, res: apiError(415, "invalid_request", "Content-Type must be application/json") };
  }
  const text = await req.text();
  if (text.length > maxBytes) return { ok: false, res: apiError(413, "invalid_request", "Request body too large") };
  try { return { ok: true, body: JSON.parse(text) }; } catch {
    return { ok: false, res: apiError(400, "invalid_request", "Body is not valid JSON") };
  }
}
