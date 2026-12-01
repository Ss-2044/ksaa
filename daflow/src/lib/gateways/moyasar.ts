import type { GatewayAdapter, GatewayEvent, GatewayStatus } from "./types";
import { safeEqual } from "@/lib/crypto";

/**
 * Moyasar adapter using the hosted Invoices page (customer enters card details on Moyasar, never on our side).
 *
 * ⚠️ Written from Moyasar's public API conventions (v1: Basic auth with the secret key, /invoices, /payments/:id/refund,
 * webhook body with `secret_token`). It could not be checked against the live docs from the build environment —
 * verify field names against https://docs.moyasar.com before enabling with MOYASAR_ADAPTER=live.
 */
const BASE = process.env.MOYASAR_API_BASE ?? "https://api.moyasar.com/v1";
const TIMEOUT_MS = 8_000;

type Creds = Parameters<GatewayAdapter["createPayment"]>[1];

async function call(path: string, creds: Creds, init: RequestInit = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: {
      Authorization: `Basic ${Buffer.from(`${creds.secretKey}:`).toString("base64")}`,
      "Content-Type": "application/json",
      Accept: "application/json",
      ...init.headers,
    },
  });
  const body = await res.json().catch(() => ({}));
  return { status: res.status, body };
}

const toStatus = (s: string): GatewayStatus =>
  s === "paid" || s === "captured" ? "succeeded" : s === "failed" || s === "expired" || s === "canceled" || s === "voided" ? "failed" : s === "refunded" ? "refunded" : "pending";

export const moyasarAdapter: GatewayAdapter = {
  provider: "MOYASAR",
  kind: "live",

  async verifyCredentials(creds) {
    if (creds.sandbox && !creds.secretKey.startsWith("sk_test_")) return { ok: false, error: "Sandbox requires an sk_test_ key" };
    try {
      const r = await call("/payments?page=1", creds);
      return r.status === 200 ? { ok: true } : { ok: false, error: `Moyasar rejected the key (HTTP ${r.status})` };
    } catch (e) {
      return { ok: false, error: `Moyasar unreachable: ${(e as Error).message}` };
    }
  },

  async createPayment(input, creds) {
    try {
      const r = await call("/invoices", creds, {
        method: "POST",
        body: JSON.stringify({
          amount: input.amount, // Moyasar uses the smallest unit (halalas)
          currency: input.currency,
          description: input.description || input.reference || `Payment ${input.paymentId}`,
          callback_url: input.returnUrl,
          success_url: input.returnUrl,
          back_url: input.returnUrl,
          metadata: { daflow_payment_id: input.paymentId, reference: input.reference ?? "" },
        }),
      });
      if (r.status === 201 || r.status === 200) {
        return { ok: true, status: "pending", gatewayPaymentId: String(r.body.id), redirectUrl: String(r.body.url) };
      }
      // 4xx = our request/credentials are wrong → retrying on another gateway is still useful for the customer
      return {
        ok: false, retryable: r.status >= 500 || r.status === 429 || r.status === 401,
        errorCode: `moyasar_${r.status}`, errorMessage: String(r.body?.message ?? r.body?.type ?? "Moyasar error"),
      };
    } catch (e) {
      return { ok: false, retryable: true, errorCode: "gateway_timeout", errorMessage: (e as Error).message };
    }
  },

  async getStatus(gatewayPaymentId, creds) {
    const r = await call(`/invoices/${encodeURIComponent(gatewayPaymentId)}`, creds);
    return toStatus(String(r.body?.status ?? ""));
  },

  async refund(gatewayPaymentId, amount, creds) {
    // Refunds apply to the underlying payment of the invoice
    const inv = await call(`/invoices/${encodeURIComponent(gatewayPaymentId)}`, creds);
    const payment = (inv.body?.payments as { id: string; status: string }[] | undefined)?.find((p) => p.status === "paid" || p.status === "captured");
    if (!payment) return { ok: false, error: "No paid payment on this invoice" };
    const r = await call(`/payments/${encodeURIComponent(payment.id)}/refund`, creds, { method: "POST", body: JSON.stringify({ amount }) });
    return r.status === 200 || r.status === 201 ? { ok: true, refundId: String(r.body.id ?? payment.id) } : { ok: false, error: String(r.body?.message ?? `HTTP ${r.status}`) };
  },

  peekPaymentId(rawBody) {
    try {
      const d = JSON.parse(rawBody)?.data;
      return (d?.invoice_id ?? d?.id ?? null) as string | null;
    } catch { return null; }
  },

  parseWebhook(rawBody, _headers, creds): GatewayEvent | null {
    try {
      const e = JSON.parse(rawBody);
      // Moyasar authenticates webhooks with a shared secret token in the body
      if (!creds.webhookSecret || typeof e.secret_token !== "string" || !safeEqual(e.secret_token, creds.webhookSecret)) return null;
      const type = e.type === "payment_paid" ? "payment.succeeded" : e.type === "payment_failed" ? "payment.failed" : e.type === "payment_refunded" ? "refund.succeeded" : "other";
      return {
        externalId: String(e.id), type, gatewayPaymentId: String(e.data?.invoice_id ?? e.data?.id),
        failureCode: e.data?.source?.response_code, failureMessage: e.data?.source?.message, raw: e,
      };
    } catch { return null; }
  },
};
