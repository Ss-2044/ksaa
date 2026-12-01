import { after, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { apiError, authenticate, json, readJson } from "@/lib/api/http";
import { refundSchema, zodMessage } from "@/lib/api/schemas";
import { dispatchEvent, refundPayment, RefundError } from "@/lib/payments/orchestrator";
import { clientIp } from "@/lib/rate-limit";

/** POST /api/v1/payments/:id/refunds — full (no amount) or partial refund. */
export async function POST(req: NextRequest, ctx: RouteContext<"/api/v1/payments/[id]/refunds">) {
  const auth = await authenticate(req);
  if ("error" in auth) return auth.error;
  const { id } = await ctx.params;
  const raw = await readJson(req);
  if (!raw.ok) return raw.res;
  const parsed = refundSchema.safeParse(raw.body);
  if (!parsed.success) return apiError(400, "invalid_request", zodMessage(parsed.error), {}, auth.headers);

  try {
    const payment = await refundPayment(auth.merchant.id, id, parsed.data.amount, parsed.data.reason);
    if (!payment) return apiError(404, "not_found", "Payment not found", {}, auth.headers);
    await db.auditLog.create({
      data: { merchantId: auth.merchant.id, action: "payment.refunded", target: id, ip: clientIp(req.headers), metadata: { amount: parsed.data.amount ?? "full", apiKey: auth.key.prefix } },
    });
    after(() => dispatchEvent(auth.merchant.id, "refund.created", payment));
    return json(payment, 201, auth.headers);
  } catch (e) {
    if (e instanceof RefundError) {
      const status = e.code === "gateway_error" ? 502 : 400;
      return apiError(status, e.code === "gateway_error" ? "gateway_error" : "invalid_request", e.message, { code: e.code }, auth.headers);
    }
    throw e;
  }
}
