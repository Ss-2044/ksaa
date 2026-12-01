"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { authorize, ForbiddenError } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { encrypt } from "@/lib/crypto";
import { audit } from "@/lib/audit";
import { GATEWAYS } from "@/lib/gateways-meta";
import { getAdapter } from "@/lib/gateways";
import type { ActionResult } from "@/lib/dashboard/action-result";

const schema = z.object({
  provider: z.enum(GATEWAYS as [string, ...string[]]),
  publishableKey: z.string().trim().min(8).max(300),
  secretKey: z.string().trim().min(8).max(300),
  webhookSecret: z.string().trim().max(300).optional(),
  sandbox: z.literal("on").optional(),
});

export async function connectGateway(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  try {
    const { merchant, user } = await authorize("gateways:manage");
    const parsed = schema.safeParse(Object.fromEntries(form));
    if (!parsed.success) return { error: "invalid", nonce: Date.now() };
    const d = parsed.data;
    const provider = d.provider as (typeof GATEWAYS)[number];
    // Check the keys with the gateway before storing them
    const check = await getAdapter(provider).verifyCredentials({
      publishableKey: d.publishableKey, secretKey: d.secretKey, webhookSecret: d.webhookSecret, sandbox: d.sandbox === "on",
    });
    if (!check.ok) {
      await audit({ action: "gateway.verify_failed", merchantId: merchant.id, userId: user.id, target: provider });
      return { error: "verify", message: check.error, nonce: Date.now() };
    }
    const data = {
      status: "CONNECTED" as const,
      sandbox: d.sandbox === "on",
      // Secrets are encrypted at rest and never sent back to the browser
      encryptedCredentials: encrypt(JSON.stringify({ publishableKey: d.publishableKey, secretKey: d.secretKey, webhookSecret: d.webhookSecret || undefined })),
      credentialHint: d.publishableKey.slice(-4),
      lastCheckedAt: new Date(),
      lastError: null,
    };
    await db.gatewayConnection.upsert({
      where: { merchantId_provider: { merchantId: merchant.id, provider } },
      create: { merchantId: merchant.id, provider, ...data },
      update: data,
    });
    await audit({ action: "gateway.connected", merchantId: merchant.id, userId: user.id, target: provider, metadata: { sandbox: data.sandbox } });
    revalidatePath("/[locale]/dashboard/gateways", "page");
    return { ok: true, message: "connected", nonce: Date.now() };
  } catch (e) {
    if (e instanceof ForbiddenError) return { error: "forbidden", nonce: Date.now() };
    throw e;
  }
}

export async function disconnectGateway(form: FormData) {
  const { merchant, user } = await authorize("gateways:manage");
  const provider = z.enum(GATEWAYS as [string, ...string[]]).parse(form.get("provider")) as (typeof GATEWAYS)[number];
  await db.gatewayConnection.updateMany({
    where: { merchantId: merchant.id, provider },
    data: { status: "DISCONNECTED", encryptedCredentials: null, credentialHint: null },
  });
  await audit({ action: "gateway.disconnected", merchantId: merchant.id, userId: user.id, target: provider });
  revalidatePath("/[locale]/dashboard/gateways", "page");
}
