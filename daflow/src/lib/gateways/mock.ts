import { createHmac, randomUUID } from "node:crypto";
import type { GatewayProvider } from "@prisma/client";
import { MOCK_SUCCESS_RATE } from "@/lib/gateways-meta";
import { safeEqual } from "@/lib/crypto";
import { siteConfig } from "@/config/site";
import type { CreatePaymentInput, GatewayAdapter, GatewayCredentials, GatewayEvent } from "./types";

/**
 * Simulated gateway. Behaviour:
 *  - latency 80–450ms
 *  - technical failure ("gateway_unavailable"/"gateway_timeout") at a per-gateway rate → triggers failover
 *  - otherwise returns a hosted-checkout URL on our own mock page (/checkout/mock/:id) where the
 *    "customer" approves or declines; the mock page then sends a signed webhook back to us.
 * No card data is ever collected.
 */
const TECH_FAILURE_RATE: Record<GatewayProvider, number> = {
  MOYASAR: 1 - MOCK_SUCCESS_RATE.MOYASAR,
  HYPERPAY: 1 - MOCK_SUCCESS_RATE.HYPERPAY,
  TAP: 1 - MOCK_SUCCESS_RATE.TAP,
  GEIDEA: 1 - MOCK_SUCCESS_RATE.GEIDEA,
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Webhook signing secret for the mock gateway: the merchant's configured secret, else one derived from the server secret. */
export function mockWebhookSecret(provider: GatewayProvider, creds: GatewayCredentials) {
  return creds.webhookSecret || createHmac("sha256", process.env.AUTH_SECRET ?? "dev").update(`mock:${provider}:${creds.publishableKey}`).digest("hex");
}

export function signMockWebhook(body: string, secret: string) {
  return createHmac("sha256", secret).update(body).digest("hex");
}

export function createMockAdapter(provider: GatewayProvider): GatewayAdapter {
  const prefix = `mock_${provider.toLowerCase()}_`;
  return {
    provider,
    kind: "mock",

    async verifyCredentials(creds) {
      await sleep(120);
      if (!/^pk_(test|live)_/.test(creds.publishableKey) || !/^sk_(test|live)_/.test(creds.secretKey)) {
        return { ok: false, error: "Keys must start with pk_test_/pk_live_ and sk_test_/sk_live_" };
      }
      return { ok: true };
    },

    async createPayment(input: CreatePaymentInput) {
      await sleep(80 + Math.random() * 370);
      const forcedDown =
        input.simulate === "all_gateways_down" ||
        (input.simulate === "first_gateway_down" && input.idempotencyKey.endsWith(":1"));
      if (forcedDown || Math.random() < TECH_FAILURE_RATE[provider]) {
        const timeout = Math.random() < 0.5;
        return {
          ok: false, retryable: true,
          errorCode: timeout ? "gateway_timeout" : "gateway_unavailable",
          errorMessage: timeout ? `${provider} did not respond in time` : `${provider} returned 503`,
        };
      }
      const gatewayPaymentId = `${prefix}${randomUUID().replaceAll("-", "").slice(0, 20)}`;
      return { ok: true, status: "pending", gatewayPaymentId, redirectUrl: `${siteConfig.url}/checkout/mock/${gatewayPaymentId}` };
    },

    async getStatus() {
      // The mock gateway's state lives in our DB (attempt status); the orchestrator reads it directly.
      return "pending";
    },

    async refund(gatewayPaymentId) {
      await sleep(100);
      if (!gatewayPaymentId.startsWith(prefix)) return { ok: false, error: "unknown payment" };
      return { ok: true, refundId: `${prefix}rf_${randomUUID().slice(0, 12)}` };
    },

    peekPaymentId(rawBody) {
      try {
        const id = JSON.parse(rawBody)?.data?.id;
        return typeof id === "string" && id.startsWith(prefix) ? id : null;
      } catch { return null; }
    },

    parseWebhook(rawBody, headers, creds): GatewayEvent | null {
      const sig = headers.get("x-mock-signature") ?? "";
      if (!safeEqual(sig, signMockWebhook(rawBody, mockWebhookSecret(provider, creds)))) return null;
      try {
        const e = JSON.parse(rawBody);
        const type = e.type === "payment.paid" ? "payment.succeeded" : e.type === "payment.failed" ? "payment.failed" : "other";
        return { externalId: String(e.id), type, gatewayPaymentId: String(e.data.id), failureCode: e.data.failure_code, failureMessage: e.data.failure_message, raw: e };
      } catch { return null; }
    },
  };
}
