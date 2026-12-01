import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { apiError, authenticate, json } from "@/lib/api/http";
import { serializePayment } from "@/lib/payments/serialize";

/** GET /api/v1/payments/:id — payment status with every gateway attempt. */
export async function GET(req: NextRequest, ctx: RouteContext<"/api/v1/payments/[id]">) {
  const auth = await authenticate(req);
  if ("error" in auth) return auth.error;
  const { id } = await ctx.params;
  const p = await db.payment.findFirst({
    where: { id, merchantId: auth.merchant.id }, // scoped: other merchants' IDs are 404
    include: { attempts: { orderBy: { sequence: "asc" } }, refunds: true },
  });
  if (!p) return apiError(404, "not_found", "Payment not found", {}, auth.headers);
  return json(serializePayment(p), 200, auth.headers);
}
