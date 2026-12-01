import type { Payment, PaymentAttempt, Refund } from "@prisma/client";
import type { Decision } from "@/lib/routing/engine";

const lc = (v: string | null | undefined) => (v ? v.toLowerCase() : null);

/** Public API representation (snake_case, lowercase enums, amounts in halalas). */
export function serializePayment(p: Payment & { attempts?: PaymentAttempt[]; refunds?: Refund[] }) {
  const d = p.routingDecision as Decision | null;
  return {
    id: p.id,
    object: "payment",
    status: lc(p.status),
    amount: p.amount,
    currency: p.currency,
    method: lc(p.method),
    gateway: lc(p.gateway),
    redirect_url: p.status === "PENDING" ? p.redirectUrl : null,
    reference: p.reference,
    description: p.description,
    customer: { email: p.customerEmail },
    metadata: p.metadata ?? {},
    fee: p.fee,
    refunded_amount: p.refundedAmount,
    failure: p.failureCode ? { code: p.failureCode, message: p.failureMessage } : null,
    routing: d ? {
      rule: d.ruleName, strategy: lc(d.strategy), reason: p.routingReason,
      order: d.order.map((g) => g.toLowerCase()),
    } : { reason: p.routingReason },
    attempts: p.attempts?.map((a) => ({
      gateway: lc(a.gateway), sequence: a.sequence, status: lc(a.status), latency_ms: a.latencyMs,
      error: a.errorCode ? { code: a.errorCode, message: a.errorMessage } : null, created_at: a.createdAt.toISOString(),
    })),
    refunds: p.refunds?.map((r) => ({ id: r.id, amount: r.amount, reason: r.reason, created_at: r.createdAt.toISOString() })),
    livemode: p.livemode,
    created_at: p.createdAt.toISOString(),
  };
}
