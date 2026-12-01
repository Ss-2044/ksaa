"use server";
import { revalidatePath } from "next/cache";
import { getLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { z } from "zod";
import type { GatewayProvider, PaymentMethod } from "@prisma/client";
import { authorize, ForbiddenError } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
import { GATEWAYS, METHODS } from "@/lib/gateways-meta";
import type { ActionResult } from "@/lib/dashboard/action-result";
import type { RuleConditions } from "@/lib/routing/conditions";

const sarToHalalas = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "").trim();
  if (!s) return undefined;
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : NaN;
};

const schema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2).max(80),
  strategy: z.enum(["LOWEST_FEE", "HIGHEST_SUCCESS", "FIXED"]),
  gateway: z.enum(GATEWAYS as [GatewayProvider, ...GatewayProvider[]]).optional(),
  enabled: z.boolean(),
});

const refresh = () => revalidatePath("/[locale]/dashboard/routing", "page");

export async function saveRule(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  try {
    const { merchant, user } = await authorize("routing:manage");
    const parsed = schema.safeParse({
      id: form.get("id") || undefined,
      name: form.get("name"),
      strategy: form.get("strategy"),
      gateway: form.get("gateway") || undefined,
      enabled: form.get("enabled") === "on",
    });
    const minAmount = sarToHalalas(form.get("minAmount"));
    const maxAmount = sarToHalalas(form.get("maxAmount"));
    if (!parsed.success || Number.isNaN(minAmount) || Number.isNaN(maxAmount) || (minAmount != null && maxAmount != null && minAmount > maxAmount)) {
      return { error: "invalid", nonce: Date.now() };
    }
    const d = parsed.data;
    if (d.strategy === "FIXED" && !d.gateway) return { error: "invalid", nonce: Date.now() };

    const methods = form.getAll("methods").map(String).filter((m): m is PaymentMethod => METHODS.includes(m as PaymentMethod));
    const primary = d.strategy === "FIXED" ? d.gateway : undefined;
    const fallbacks = [...new Set(form.getAll("fallbacks").map(String))]
      .filter((g): g is GatewayProvider => GATEWAYS.includes(g as GatewayProvider) && g !== primary);
    const conditions: RuleConditions = {
      ...(methods.length && methods.length < METHODS.length ? { methods } : {}),
      ...(minAmount != null ? { minAmount } : {}),
      ...(maxAmount != null ? { maxAmount } : {}),
    };
    const data = { name: d.name, strategy: d.strategy, gateway: primary ?? null, fallbacks, conditions, enabled: d.enabled };

    if (d.id) {
      const res = await db.routingRule.updateMany({ where: { id: d.id, merchantId: merchant.id }, data });
      if (!res.count) return { error: "invalid", nonce: Date.now() };
    } else {
      const last = await db.routingRule.findFirst({ where: { merchantId: merchant.id }, orderBy: { priority: "desc" } });
      await db.routingRule.create({ data: { ...data, merchantId: merchant.id, priority: (last?.priority ?? 0) + 10 } });
    }
    await audit({ action: d.id ? "routing_rule.updated" : "routing_rule.created", merchantId: merchant.id, userId: user.id, target: d.name, metadata: { strategy: d.strategy } });
  } catch (e) {
    if (e instanceof ForbiddenError) return { error: "forbidden", nonce: Date.now() };
    throw e;
  }
  refresh();
  // Back to the list (outside try: redirect() throws by design)
  redirect({ href: "/dashboard/routing", locale: await getLocale() });
  return { ok: true };
}

export async function deleteRule(form: FormData) {
  const { merchant, user } = await authorize("routing:manage");
  const id = String(form.get("id"));
  const rule = await db.routingRule.findFirst({ where: { id, merchantId: merchant.id } });
  if (!rule) return;
  await db.routingRule.delete({ where: { id } });
  await audit({ action: "routing_rule.deleted", merchantId: merchant.id, userId: user.id, target: rule.name });
  refresh();
}

export async function toggleRule(form: FormData) {
  const { merchant, user } = await authorize("routing:manage");
  const id = String(form.get("id"));
  const rule = await db.routingRule.findFirst({ where: { id, merchantId: merchant.id } });
  if (!rule) return;
  await db.routingRule.update({ where: { id }, data: { enabled: !rule.enabled } });
  await audit({ action: rule.enabled ? "routing_rule.disabled" : "routing_rule.enabled", merchantId: merchant.id, userId: user.id, target: rule.name });
  refresh();
}

/** Swap priority with the neighbour above/below. */
export async function moveRule(form: FormData) {
  const { merchant, user } = await authorize("routing:manage");
  const id = String(form.get("id"));
  const dir = form.get("dir") === "up" ? "up" : "down";
  const rules = await db.routingRule.findMany({ where: { merchantId: merchant.id }, orderBy: [{ priority: "asc" }, { createdAt: "asc" }] });
  const i = rules.findIndex((r) => r.id === id);
  const j = dir === "up" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= rules.length) return;
  [rules[i], rules[j]] = [rules[j], rules[i]];
  // Renumber everything (10, 20, 30…) so priorities stay unique and gap-free
  await db.$transaction(rules.map((r, k) => db.routingRule.update({ where: { id: r.id }, data: { priority: (k + 1) * 10 } })));
  await audit({ action: "routing_rule.reordered", merchantId: merchant.id, userId: user.id, target: rules[j].name, metadata: { dir } });
  refresh();
}
