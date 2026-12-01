"use server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { readCredentials } from "@/lib/gateways";
import { mockWebhookSecret, signMockWebhook } from "@/lib/gateways/mock";
import { randomToken } from "@/lib/crypto";
import { siteConfig } from "@/config/site";
import { merchantReturnUrl } from "@/lib/payments/return-url";

/**
 * Plays the part of the gateway: after the "customer" decides, the mock gateway sends a signed webhook
 * to Daflow exactly like a real gateway would, then returns the customer via the return URL.
 */
export async function completeMockPayment(form: FormData) {
  const gid = String(form.get("gid"));
  const outcome = form.get("outcome") === "approve" ? "approve" : "decline";
  const attempt = await db.paymentAttempt.findFirst({ where: { gatewayPaymentId: gid, status: "PENDING" }, include: { payment: true } });
  if (!attempt) redirect(`/checkout/result`);

  const conn = await db.gatewayConnection.findUnique({ where: { merchantId_provider: { merchantId: attempt.payment.merchantId, provider: attempt.gateway } } });
  const creds = conn && readCredentials(conn);
  if (creds) {
    const body = JSON.stringify({
      id: `evt_${randomToken(10)}`,
      type: outcome === "approve" ? "payment.paid" : "payment.failed",
      data: { id: gid, ...(outcome === "decline" && { failure_code: "do_not_honor", failure_message: "Issuer declined (simulated)" }) },
    });
    await fetch(`${siteConfig.url}/api/webhooks/${attempt.gateway.toLowerCase()}`, {
      method: "POST", body,
      headers: { "Content-Type": "application/json", "X-Mock-Signature": signMockWebhook(body, mockWebhookSecret(attempt.gateway, creds)) },
      signal: AbortSignal.timeout(10_000),
    });
  }
  // Absolute URL → full-page navigation to the merchant (status read after our webhook handler ran)
  const p = await db.payment.findUniqueOrThrow({ where: { id: attempt.paymentId }, select: { id: true, status: true, callbackUrl: true } });
  redirect(merchantReturnUrl(p));
}
