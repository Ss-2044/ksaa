import "server-only";
import { createHmac } from "node:crypto";
import { lookup } from "node:dns/promises";
import dns from "node:dns";
import { Agent, fetch as undiciFetch } from "undici";
import { isIP } from "node:net";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { decrypt, randomToken } from "@/lib/crypto";
import type { WebhookEvent } from "./events";
import { allowLocalUrls } from "@/lib/env";

/** Signature header: `t=<unix>,v1=<hex hmac_sha256(secret, "<t>.<body>")>` */
export function signPayload(body: string, secret: string, t = Math.floor(Date.now() / 1000)) {
  return `t=${t},v1=${createHmac("sha256", secret).update(`${t}.${body}`).digest("hex")}`;
}

const PRIVATE_V4 = [/^10\./, /^127\./, /^169\.254\./, /^172\.(1[6-9]|2\d|3[01])\./, /^192\.168\./, /^0\./, /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./];
export function isPrivateAddress(ip: string): boolean {
  if (isIP(ip) === 4) return PRIVATE_V4.some((r) => r.test(ip));
  const v6 = ip.toLowerCase();
  return v6 === "::1" || v6 === "::" || v6.startsWith("fc") || v6.startsWith("fd") || v6.startsWith("fe80") || (v6.startsWith("::ffff:") && isPrivateAddress(v6.slice(7)));
}

/** SSRF guard: merchant-supplied URLs must not reach internal networks (localhost allowed outside production). */
export async function assertPublicUrl(raw: string) {
  const url = new URL(raw);
  if (allowLocalUrls() && (url.hostname === "localhost" || url.hostname === "127.0.0.1")) return;
  if (url.protocol !== "https:") throw new Error("webhook URL must be https");
  const addrs = isIP(url.hostname) ? [{ address: url.hostname }] : await lookup(url.hostname, { all: true });
  if (addrs.some((a) => isPrivateAddress(a.address))) throw new Error("webhook URL resolves to a private address");
}

/**
 * DNS-rebinding-safe connections: the address is validated *at connect time* (the same lookup the socket uses),
 * so a hostname can't resolve to a public IP during the check and to 169.254.169.254 a moment later.
 */
const safeAgent = new Agent({
  connect: {
    lookup(hostname, options, cb) {
      dns.lookup(hostname, { ...options, all: true }, (err, addresses) => {
        if (err) return cb(err, "", 0);
        const list = addresses as unknown as dns.LookupAddress[];
        const local = allowLocalUrls() && (hostname === "localhost" || hostname === "127.0.0.1");
        if (!local && list.some((a) => isPrivateAddress(a.address))) return cb(new Error(`blocked private address for ${hostname}`), "", 0);
        // Node passes `all: true` when it wants the array form
        if ((options as dns.LookupOptions).all) return (cb as unknown as (e: null, a: dns.LookupAddress[]) => void)(null, list);
        cb(null, list[0].address, list[0].family);
      });
    },
  },
});

const RETRY_DELAYS = [0, 1_000, 4_000];

async function deliver(endpoint: { id: string; url: string; encryptedSecret: string }, event: WebhookEvent, payload: Prisma.InputJsonValue) {
  const body = JSON.stringify(payload);
  const secret = decrypt(endpoint.encryptedSecret);
  let statusCode: number | null = null;
  let success = false;
  let attempts = 0;
  for (const delay of RETRY_DELAYS) {
    if (delay) await new Promise((r) => setTimeout(r, delay));
    attempts++;
    try {
      await assertPublicUrl(endpoint.url);
      const res = await undiciFetch(endpoint.url, {
        dispatcher: safeAgent,
        method: "POST",
        body,
        redirect: "manual", // never follow redirects (could point inside the network)
        signal: AbortSignal.timeout(5_000),
        headers: { "Content-Type": "application/json", "User-Agent": "Daflow-Webhooks/1.0", "Daflow-Signature": signPayload(body, secret), "Daflow-Event": event },
      });
      statusCode = res.status;
      success = res.ok;
      if (success || (res.status >= 400 && res.status < 500 && res.status !== 429)) break; // don't retry client errors
    } catch {
      statusCode = null;
    }
  }
  await db.webhookDelivery.create({ data: { endpointId: endpoint.id, event, payload, statusCode, success, attempts } });
}

/** Send an event to every subscribed endpoint of the merchant. Call inside `after()` so it never delays API responses. */
export async function dispatchEvent(merchantId: string, event: WebhookEvent, data: Prisma.InputJsonValue) {
  const endpoints = await db.webhookEndpoint.findMany({ where: { merchantId, enabled: true, events: { has: event } } });
  if (!endpoints.length) return;
  const payload = { id: `evt_${randomToken(12)}`, type: event, created_at: new Date().toISOString(), data };
  await Promise.allSettled(endpoints.map((e) => deliver(e, event, payload)));
}
