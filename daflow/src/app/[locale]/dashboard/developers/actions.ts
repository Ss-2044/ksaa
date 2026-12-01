"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { authorize, ForbiddenError } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
import { encrypt, randomToken } from "@/lib/crypto";
import { generateApiKey } from "@/lib/api-keys";
import { WEBHOOK_EVENTS } from "@/lib/webhooks/events";
import { allowLocalUrls } from "@/lib/env";
import type { ActionResult } from "@/lib/dashboard/action-result";

const refresh = () => revalidatePath("/[locale]/dashboard/developers", "page");
const guard = async <T,>(fn: () => Promise<T>): Promise<T | ActionResult> => {
  try { return await fn(); } catch (e) {
    if (e instanceof ForbiddenError) return { error: "forbidden", nonce: Date.now() };
    throw e;
  }
};

export async function createApiKey(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  return guard(async () => {
    const { merchant, user } = await authorize("developers:manage");
    const parsed = z.object({ name: z.string().trim().min(2).max(60), mode: z.enum(["TEST", "LIVE"]) }).safeParse(Object.fromEntries(form));
    if (!parsed.success) return { error: "invalid", nonce: Date.now() };
    const key = generateApiKey(parsed.data.mode);
    await db.apiKey.create({ data: { merchantId: merchant.id, name: parsed.data.name, mode: parsed.data.mode, prefix: key.prefix, hash: key.hash } });
    await audit({ action: "api_key.created", merchantId: merchant.id, userId: user.id, target: key.prefix, metadata: { mode: parsed.data.mode } });
    refresh();
    return { ok: true, secret: key.secret, nonce: Date.now() };
  });
}

export async function revokeApiKey(form: FormData) {
  const { merchant, user } = await authorize("developers:manage");
  const id = String(form.get("id"));
  const key = await db.apiKey.findFirst({ where: { id, merchantId: merchant.id, revokedAt: null } });
  if (!key) return;
  await db.apiKey.update({ where: { id }, data: { revokedAt: new Date() } });
  await audit({ action: "api_key.revoked", merchantId: merchant.id, userId: user.id, target: key.prefix });
  refresh();
}

const httpsUrl = z.url().max(500).refine((u) => {
  const url = new URL(u);
  return url.protocol === "https:" || (allowLocalUrls() && url.hostname === "localhost");
});

export async function createWebhook(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  return guard(async () => {
    const { merchant, user } = await authorize("developers:manage");
    const url = httpsUrl.safeParse(String(form.get("url") ?? "").trim());
    const events = form.getAll("events").map(String).filter((e) => (WEBHOOK_EVENTS as readonly string[]).includes(e));
    if (!url.success || events.length === 0) return { error: "invalid", nonce: Date.now() };
    const secret = `whsec_${randomToken(24)}`;
    await db.webhookEndpoint.create({ data: { merchantId: merchant.id, url: url.data, events, encryptedSecret: encrypt(secret) } });
    await audit({ action: "webhook.created", merchantId: merchant.id, userId: user.id, target: url.data, metadata: { events } });
    refresh();
    return { ok: true, secret, nonce: Date.now() };
  });
}

export async function deleteWebhook(form: FormData) {
  const { merchant, user } = await authorize("developers:manage");
  const id = String(form.get("id"));
  const ep = await db.webhookEndpoint.findFirst({ where: { id, merchantId: merchant.id } });
  if (!ep) return;
  await db.webhookEndpoint.delete({ where: { id } });
  await audit({ action: "webhook.deleted", merchantId: merchant.id, userId: user.id, target: ep.url });
  refresh();
}
