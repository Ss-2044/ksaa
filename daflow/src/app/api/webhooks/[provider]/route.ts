import { after, NextResponse, type NextRequest } from "next/server";
import { Prisma, type GatewayProvider } from "@prisma/client";
import { db } from "@/lib/db";
import { getAdapter, readCredentials } from "@/lib/gateways";
import { GATEWAYS } from "@/lib/gateways-meta";
import { applyGatewayEvent, dispatchEvent } from "@/lib/payments/orchestrator";
import { clientIp, rateLimit } from "@/lib/rate-limit";

/**
 * Inbound webhooks from gateways: /api/webhooks/moyasar, /hyperpay, /tap, /geidea
 * 1. find the payment from the body → merchant credentials
 * 2. verify the signature/secret with that gateway's adapter (reject otherwise)
 * 3. de-duplicate by (provider, event id), then apply idempotently
 */
export async function POST(req: NextRequest, ctx: RouteContext<"/api/webhooks/[provider]">) {
  const provider = (await ctx.params).provider.toUpperCase() as GatewayProvider;
  if (!GATEWAYS.includes(provider)) return NextResponse.json({ error: "unknown provider" }, { status: 404 });
  if (!(await rateLimit(`gw-hook:${clientIp(req.headers)}`, 300, 60_000)).ok) return NextResponse.json({ error: "rate_limited" }, { status: 429 });

  const raw = await req.text();
  if (raw.length > 64_000) return NextResponse.json({ error: "too large" }, { status: 413 });
  const adapter = getAdapter(provider);

  const gwId = adapter.peekPaymentId(raw);
  const attempt = gwId ? await db.paymentAttempt.findFirst({ where: { gateway: provider, gatewayPaymentId: gwId }, include: { payment: { select: { merchantId: true } } } }) : null;
  if (!attempt) return NextResponse.json({ error: "unknown payment" }, { status: 404 });

  const conn = await db.gatewayConnection.findUnique({ where: { merchantId_provider: { merchantId: attempt.payment.merchantId, provider } } });
  const creds = conn && readCredentials(conn);
  const event = creds ? adapter.parseWebhook(raw, req.headers, creds) : null;
  if (!event) {
    await db.auditLog.create({ data: { merchantId: attempt.payment.merchantId, action: "gateway_webhook.rejected", target: provider, ip: clientIp(req.headers) } });
    return NextResponse.json({ error: "invalid signature" }, { status: 401 });
  }

  try {
    await db.gatewayEvent.create({ data: { provider, externalId: event.externalId, type: event.type, payload: event.raw as Prisma.InputJsonValue, verified: true } });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") return NextResponse.json({ received: true, duplicate: true });
    throw e;
  }

  const result = await applyGatewayEvent(provider, event);
  await db.gatewayEvent.update({ where: { provider_externalId: { provider, externalId: event.externalId } }, data: { processed: result.handled } });
  if (result.handled) after(() => dispatchEvent(result.merchantId, result.event, result.payment));
  return NextResponse.json({ received: true, handled: result.handled });
}
