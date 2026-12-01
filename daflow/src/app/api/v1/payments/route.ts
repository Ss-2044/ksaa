import { after, type NextRequest } from "next/server";
import type { PaymentMethod } from "@prisma/client";
import { apiError, authenticate, json, readJson } from "@/lib/api/http";
import { createPaymentSchema, idempotencyKey, zodMessage } from "@/lib/api/schemas";
import { createPayment, dispatchEvent, IdempotencyConflictError } from "@/lib/payments/orchestrator";
import { NoGatewayError } from "@/lib/routing/engine";

/** POST /api/v1/payments — create a payment and get the hosted payment page URL. */
export async function POST(req: NextRequest) {
  const auth = await authenticate(req);
  if ("error" in auth) return auth.error;
  const { merchant, key, headers } = auth;

  const idem = req.headers.get("idempotency-key");
  if (idem !== null && !idempotencyKey.safeParse(idem).success) {
    return apiError(400, "invalid_request", "Idempotency-Key must be 1–255 chars of [A-Za-z0-9._:-]", {}, headers);
  }

  const raw = await readJson(req);
  if (!raw.ok) return raw.res;
  const parsed = createPaymentSchema.safeParse(raw.body);
  if (!parsed.success) return apiError(400, "invalid_request", zodMessage(parsed.error), {}, headers);
  const b = parsed.data;
  if (b.simulate && key.mode === "LIVE") return apiError(400, "invalid_request", "simulate is only available with test keys", {}, headers);

  try {
    const r = await createPayment(merchant, key.mode === "LIVE", {
      amount: b.amount, currency: b.currency, method: b.method.toUpperCase() as PaymentMethod,
      description: b.description, reference: b.reference, callbackUrl: b.callback_url,
      customerEmail: b.customer?.email, metadata: b.metadata, idempotencyKey: idem ?? undefined, simulate: b.simulate,
    });
    if (!r.replayed && r.events?.length) {
      for (const ev of r.events) after(() => dispatchEvent(merchant.id, ev, r.payment));
    }
    const h = { ...headers, ...(r.replayed ? { "Idempotent-Replayed": "true" } : {}) };
    if (r.failed) {
      return apiError(502, "gateway_error", "All available gateways failed for this payment", { code: r.payment.failure?.code, payment: r.payment }, h);
    }
    return json(r.payment, r.replayed ? 200 : 201, h);
  } catch (e) {
    if (e instanceof IdempotencyConflictError) {
      return apiError(409, "idempotency_error", "This Idempotency-Key was already used with different parameters", {}, headers);
    }
    if (e instanceof NoGatewayError) {
      return apiError(422, "invalid_request", "No gateway is connected. Connect at least one gateway in the dashboard.", { code: "no_gateway_connected" }, headers);
    }
    console.error("payments.create failed", e);
    return apiError(500, "api_error", "Internal error", {}, headers);
  }
}
