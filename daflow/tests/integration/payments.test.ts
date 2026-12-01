import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { randomUUID } from "node:crypto";
import { db } from "@/lib/db";
import { applyGatewayEvent, createPayment, IdempotencyConflictError, refundPayment, RefundError } from "@/lib/payments/orchestrator";
import { cleanup, makeMerchant } from "./helpers";

let merchantId: string;
const base = { amount: 24900, currency: "SAR", method: "MADA" as const };

beforeAll(async () => {
  merchantId = (await makeMerchant()).id;
  // Remove randomness: no spontaneous technical failures from the mock gateways
  vi.spyOn(Math, "random").mockReturnValue(0.99);
});
afterAll(async () => { vi.restoreAllMocks(); await cleanup(merchantId); await db.$disconnect(); });

describe("payments orchestrator (real database)", () => {
  it("routes to the cheapest connected gateway and stores the decision", async () => {
    const r = await createPayment({ id: merchantId }, false, { ...base, idempotencyKey: randomUUID() });
    expect(r.failed).toBe(false);
    expect(r.payment.gateway).toBe("geidea");
    expect(r.payment.routing.order).toEqual(["geidea", "moyasar", "tap", "hyperpay"]);
    expect(r.payment.redirect_url).toMatch(/\/checkout\/mock\/mock_geidea_/);
  });

  it("idempotency: replay returns the same payment; different body → conflict", async () => {
    const key = randomUUID();
    const a = await createPayment({ id: merchantId }, false, { ...base, idempotencyKey: key, metadata: { b: 1, a: 2 } });
    const b = await createPayment({ id: merchantId }, false, { ...base, idempotencyKey: key, metadata: { a: 2, b: 1 } });
    expect(b.replayed).toBe(true);
    expect(b.payment.id).toBe(a.payment.id);
    await expect(createPayment({ id: merchantId }, false, { ...base, amount: 1000, idempotencyKey: key })).rejects.toBeInstanceOf(IdempotencyConflictError);
  });

  it("idempotency holds under 10 concurrent requests", async () => {
    const key = randomUUID();
    const results = await Promise.all(Array.from({ length: 10 }, () => createPayment({ id: merchantId }, false, { ...base, idempotencyKey: key })));
    expect(new Set(results.map((r) => r.payment.id)).size).toBe(1);
    expect(await db.payment.count({ where: { merchantId, idempotencyKey: key } })).toBe(1);
  });

  it("fails over on technical errors and records every attempt", async () => {
    const r = await createPayment({ id: merchantId }, false, { ...base, idempotencyKey: randomUUID(), simulate: "first_gateway_down" });
    expect(r.payment.attempts!.map((a) => [a.gateway, a.status])).toEqual([["geidea", "failed"], ["moyasar", "pending"]]);
    expect(r.events).toEqual(["payment.failover"]);
  });

  it("live keys never reach a simulator", async () => {
    const r = await createPayment({ id: merchantId }, true, { ...base, idempotencyKey: randomUUID() });
    expect(r.failed).toBe(true);
    expect(r.payment.attempts!.every((a) => a.error?.code === "gateway_not_live")).toBe(true);
    expect(r.payment.livemode).toBe(true);
  });

  it("gateway events are applied once; late/duplicate events are ignored", async () => {
    const r = await createPayment({ id: merchantId }, false, { ...base, idempotencyKey: randomUUID() });
    const gid = r.payment.redirect_url!.split("/").pop()!;
    const ev = { externalId: "e1", type: "payment.succeeded" as const, gatewayPaymentId: gid, raw: {} };
    const first = await applyGatewayEvent("GEIDEA", ev);
    expect(first.handled).toBe(true);
    expect((await applyGatewayEvent("GEIDEA", ev)).handled).toBe(false);
    expect((await applyGatewayEvent("GEIDEA", { ...ev, type: "payment.failed" })).handled).toBe(false); // can't flip a final state
    const p = await db.payment.findUniqueOrThrow({ where: { id: r.payment.id } });
    expect(p.status).toBe("SUCCEEDED");
    expect(p.fee).toBe(199); // 0.80% of 249.00 SAR
  });

  it("refunds: partial, over-refund rejected, concurrent full refunds can't double-refund", async () => {
    const r = await createPayment({ id: merchantId }, false, { ...base, idempotencyKey: randomUUID() });
    await applyGatewayEvent("GEIDEA", { externalId: randomUUID(), type: "payment.succeeded", gatewayPaymentId: r.payment.redirect_url!.split("/").pop()!, raw: {} });
    expect((await refundPayment(merchantId, r.payment.id, 4900))!.status).toBe("partially_refunded");
    await expect(refundPayment(merchantId, r.payment.id, 30000)).rejects.toBeInstanceOf(RefundError);
    const settled = await Promise.allSettled(Array.from({ length: 5 }, () => refundPayment(merchantId, r.payment.id, undefined)));
    expect(settled.filter((s) => s.status === "fulfilled")).toHaveLength(1);
    const p = await db.payment.findUniqueOrThrow({ where: { id: r.payment.id }, include: { refunds: true } });
    expect(p.refundedAmount).toBe(24900);
    expect(p.refunds.reduce((a, x) => a + x.amount, 0)).toBe(24900);
    expect(p.status).toBe("REFUNDED");
  });

  it("other merchants can't refund or see the payment", async () => {
    const r = await createPayment({ id: merchantId }, false, { ...base, idempotencyKey: randomUUID() });
    const other = await makeMerchant(["TAP"]);
    try {
      expect(await refundPayment(other.id, r.payment.id, undefined)).toBeNull();
    } finally { await cleanup(other.id); }
  });
});
