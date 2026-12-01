import "server-only";
import { Prisma, type GatewayProvider, type Merchant, type PaymentMethod } from "@prisma/client";
import { db } from "@/lib/db";
import { sha256 } from "@/lib/crypto";
import { calcFee } from "@/lib/money";
import { siteConfig } from "@/config/site";
import { getAdapter, readCredentials } from "@/lib/gateways";
import type { GatewayEvent, SimulateMode } from "@/lib/gateways/types";
import { feeTable } from "@/lib/dashboard/fees";
import { route } from "@/lib/routing/load";
import { explain } from "@/lib/routing/engine";
import { dispatchEvent } from "@/lib/webhooks/dispatch";
import { serializePayment } from "./serialize";

export class IdempotencyConflictError extends Error {
  constructor() { super("idempotency_key_reused"); }
}
export class RefundError extends Error {
  constructor(public code: "not_refundable" | "amount_too_large" | "gateway_error", message?: string) { super(message ?? code); }
}

export type CreatePaymentParams = {
  amount: number;
  currency: string;
  method: PaymentMethod;
  description?: string;
  reference?: string;
  callbackUrl?: string;
  customerEmail?: string;
  metadata?: Record<string, string | number | boolean>;
  idempotencyKey?: string;
  simulate?: SimulateMode;
};

const withAttempts = { attempts: { orderBy: { sequence: "asc" } }, refunds: true } as const;

/** JSON with object keys sorted at every level, so logically equal bodies hash equally. */
export function stableStringify(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stableStringify).join(",")}]`;
  if (v && typeof v === "object") {
    return `{${Object.keys(v).filter((k) => (v as Record<string, unknown>)[k] !== undefined).sort()
      .map((k) => `${JSON.stringify(k)}:${stableStringify((v as Record<string, unknown>)[k])}`).join(",")}}`;
  }
  return JSON.stringify(v);
}

/** Canonical hash of the request — same Idempotency-Key + different body ⇒ 409. */
function requestHash(p: CreatePaymentParams) {
  return sha256(stableStringify({ ...p, idempotencyKey: undefined }));
}

async function findReplay(merchantId: string, key: string, hash: string) {
  const existing = await db.payment.findUnique({ where: { merchantId_idempotencyKey: { merchantId, idempotencyKey: key } }, include: withAttempts });
  if (!existing) return null;
  if (existing.requestHash !== hash) throw new IdempotencyConflictError();
  return existing;
}

/**
 * Create a payment: route → try gateways in order (failover on technical errors) → return hosted-page URL.
 * Card data never touches Daflow: the customer pays on the selected gateway's hosted page.
 */
export async function createPayment(merchant: Pick<Merchant, "id">, livemode: boolean, params: CreatePaymentParams) {
  const hash = requestHash(params);
  if (params.idempotencyKey) {
    const replay = await findReplay(merchant.id, params.idempotencyKey, hash);
    if (replay) return { payment: serializePayment(replay), replayed: true, failed: replay.status === "FAILED" };
  }

  const decision = await route(merchant.id, params);

  let payment;
  try {
    payment = await db.payment.create({
      data: {
        merchantId: merchant.id, amount: params.amount, currency: params.currency, method: params.method,
        description: params.description, reference: params.reference, customerEmail: params.customerEmail,
        callbackUrl: params.callbackUrl, metadata: params.metadata ?? Prisma.JsonNull,
        idempotencyKey: params.idempotencyKey, requestHash: hash, livemode,
        ruleId: decision.ruleId, routingDecision: decision as unknown as Prisma.InputJsonValue, routingReason: explain(decision),
      },
    });
  } catch (e) {
    // Two concurrent requests with the same key: the loser replays the winner's payment
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002" && params.idempotencyKey) {
      const replay = await findReplay(merchant.id, params.idempotencyKey, hash);
      if (replay) return { payment: serializePayment(replay), replayed: true, failed: replay.status === "FAILED" };
    }
    throw e;
  }

  const conns = await db.gatewayConnection.findMany({ where: { merchantId: merchant.id, provider: { in: decision.order } } });
  let lastError: { code: string; message: string } | null = null;
  let seq = 0;
  let succeededOn: GatewayProvider | null = null;

  for (const gateway of decision.order) {
    const conn = conns.find((c) => c.provider === gateway);
    const creds = conn && readCredentials(conn);
    if (!creds) continue;
    const adapter = getAdapter(gateway);
    seq++;
    // Safety: a live (real-money) payment must never be "processed" by a simulator
    if (livemode && adapter.kind === "mock" && process.env.ALLOW_MOCK_IN_LIVE !== "true") {
      lastError = { code: "gateway_not_live", message: `${gateway} has no live adapter enabled` };
      await db.paymentAttempt.create({ data: { paymentId: payment.id, gateway, sequence: seq, status: "FAILED", errorCode: lastError.code, errorMessage: lastError.message } });
      continue;
    }
    const started = Date.now();
    const res = await adapter.createPayment({
      paymentId: payment.id, amount: params.amount, currency: params.currency, method: params.method,
      description: params.description, reference: params.reference, customerEmail: params.customerEmail,
      returnUrl: `${siteConfig.url}/api/checkout/return/${payment.id}`,
      idempotencyKey: `${payment.id}:${seq}`,
      simulate: livemode ? undefined : params.simulate,
    }, creds);
    const latencyMs = Date.now() - started;

    if (res.ok) {
      await db.$transaction([
        db.paymentAttempt.create({ data: { paymentId: payment.id, gateway, sequence: seq, status: res.status === "succeeded" ? "SUCCEEDED" : "PENDING", gatewayPaymentId: res.gatewayPaymentId, latencyMs } }),
        db.payment.update({ where: { id: payment.id }, data: { gateway, gatewayPaymentId: res.gatewayPaymentId, redirectUrl: res.redirectUrl ?? null } }),
      ]);
      succeededOn = gateway;
      break;
    }
    lastError = { code: res.errorCode, message: res.errorMessage };
    await db.paymentAttempt.create({
      data: { paymentId: payment.id, gateway, sequence: seq, status: "FAILED", gatewayPaymentId: res.gatewayPaymentId, latencyMs, errorCode: res.errorCode, errorMessage: res.errorMessage },
    });
    if (!res.retryable) break;
  }

  if (!succeededOn) {
    await db.payment.update({
      where: { id: payment.id },
      data: { status: "FAILED", failureCode: seq === 0 ? "no_gateway_available" : "all_gateways_failed", failureMessage: lastError ? `Last error: ${lastError.code} — ${lastError.message}` : "No connected gateway with credentials" },
    });
  }

  const full = await db.payment.findUniqueOrThrow({ where: { id: payment.id }, include: withAttempts });
  const body = serializePayment(full);
  return {
    payment: body, replayed: false, failed: !succeededOn,
    // Events to emit after the response is sent
    events: !succeededOn ? (["payment.failed"] as const) : seq > 1 ? (["payment.failover"] as const) : ([] as const),
  };
}

/** Apply a verified gateway event (idempotent — replays and late events are ignored). */
export async function applyGatewayEvent(provider: GatewayProvider, event: GatewayEvent) {
  const attempt = await db.paymentAttempt.findFirst({ where: { gateway: provider, gatewayPaymentId: event.gatewayPaymentId }, include: { payment: true } });
  if (!attempt) return { handled: false as const, reason: "unknown_payment" };
  const p = attempt.payment;
  if (p.status !== "PENDING") return { handled: false as const, reason: "already_final" };

  if (event.type === "payment.succeeded") {
    const rule = (await feeTable(p.merchantId))[provider]?.[p.method];
    const fee = rule ? calcFee(p.amount, rule) : 0;
    await db.$transaction([
      db.paymentAttempt.update({ where: { id: attempt.id }, data: { status: "SUCCEEDED", fee } }),
      db.payment.update({ where: { id: p.id }, data: { status: "SUCCEEDED", fee, gateway: provider, gatewayPaymentId: event.gatewayPaymentId } }),
    ]);
  } else if (event.type === "payment.failed") {
    await db.$transaction([
      db.paymentAttempt.update({ where: { id: attempt.id }, data: { status: "FAILED", errorCode: event.failureCode ?? "declined", errorMessage: event.failureMessage ?? "Declined" } }),
      db.payment.update({ where: { id: p.id }, data: { status: "FAILED", failureCode: event.failureCode ?? "declined", failureMessage: event.failureMessage ?? "Declined by issuer" } }),
    ]);
  } else {
    return { handled: false as const, reason: "ignored_type" };
  }
  const full = await db.payment.findUniqueOrThrow({ where: { id: p.id }, include: withAttempts });
  return { handled: true as const, merchantId: p.merchantId, event: (event.type === "payment.succeeded" ? "payment.succeeded" : "payment.failed") as "payment.succeeded" | "payment.failed", payment: serializePayment(full) };
}

/** Refund (full or partial). Optimistic lock on refundedAmount prevents double refunds under concurrency. */
export async function refundPayment(merchantId: string, paymentId: string, amount: number | undefined, reason?: string) {
  const p = await db.payment.findFirst({ where: { id: paymentId, merchantId } });
  if (!p) return null;
  if (!(p.status === "SUCCEEDED" || p.status === "PARTIALLY_REFUNDED") || !p.gateway || !p.gatewayPaymentId) throw new RefundError("not_refundable");
  const remaining = p.amount - p.refundedAmount;
  const value = amount ?? remaining;
  if (value <= 0 || value > remaining) throw new RefundError("amount_too_large");

  const conn = await db.gatewayConnection.findUnique({ where: { merchantId_provider: { merchantId, provider: p.gateway } } });
  const creds = conn && readCredentials(conn);
  if (!creds) throw new RefundError("gateway_error", "gateway not connected");

  // 1) Reserve the amount atomically (optimistic lock) — a concurrent refund loses here, before touching the gateway
  const newRefunded = p.refundedAmount + value;
  const reserved = await db.payment.updateMany({
    where: { id: p.id, refundedAmount: p.refundedAmount },
    data: { refundedAmount: newRefunded, status: newRefunded >= p.amount ? "REFUNDED" : "PARTIALLY_REFUNDED" },
  });
  if (reserved.count === 0) throw new RefundError("not_refundable", "concurrent refund in progress");

  // 2) Refund at the gateway; release the reservation if it fails
  const res = await getAdapter(p.gateway).refund(p.gatewayPaymentId, value, creds);
  if (!res.ok) {
    await db.$transaction(async (tx) => {
      const cur = await tx.payment.update({ where: { id: p.id }, data: { refundedAmount: { decrement: value } } });
      await tx.payment.update({ where: { id: p.id }, data: { status: cur.refundedAmount === 0 ? "SUCCEEDED" : "PARTIALLY_REFUNDED" } });
    });
    throw new RefundError("gateway_error", res.error);
  }
  await db.refund.create({ data: { paymentId: p.id, amount: value, reason, gatewayRefundId: res.refundId } });
  const full = await db.payment.findUniqueOrThrow({ where: { id: p.id }, include: withAttempts });
  return serializePayment(full);
}

export { dispatchEvent };
