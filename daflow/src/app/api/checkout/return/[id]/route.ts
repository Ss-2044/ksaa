import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { siteConfig } from "@/config/site";
import { merchantReturnUrl } from "@/lib/payments/return-url";

/**
 * Customer lands here after the gateway's hosted page. We send them back to the merchant's callback_url
 * with the payment id. Merchants must confirm the final status via webhook or GET /v1/payments/:id —
 * never trust query parameters alone.
 */
export async function GET(_req: NextRequest, ctx: RouteContext<"/api/checkout/return/[id]">) {
  const { id } = await ctx.params;
  const p = await db.payment.findUnique({ where: { id }, select: { id: true, status: true, callbackUrl: true } });
  if (!p) return NextResponse.redirect(new URL("/", siteConfig.url));
  return NextResponse.redirect(merchantReturnUrl(p), 303);
}
