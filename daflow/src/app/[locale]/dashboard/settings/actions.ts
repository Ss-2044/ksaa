"use server";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { z } from "zod";
import type { Role } from "@prisma/client";
import { authorize, ForbiddenError } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
import { randomToken } from "@/lib/crypto";
import type { ActionResult } from "@/lib/dashboard/action-result";

const ROLES: Role[] = ["OWNER", "ADMIN", "DEVELOPER", "VIEWER"];
const refresh = () => revalidatePath("/[locale]/dashboard/settings", "page");
const opt = (max: number) => z.string().trim().max(max).optional().transform((v) => v || null);

export async function updateMerchant(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  try {
    const { merchant, user } = await authorize("settings:manage");
    const parsed = z.object({
      name: z.string().trim().min(2).max(150),
      legalName: opt(200),
      commercialRegister: z.string().trim().regex(/^\d{10}$/).optional().or(z.literal("")).transform((v) => v || null),
      vatNumber: z.string().trim().regex(/^3\d{13}3$/).optional().or(z.literal("")).transform((v) => v || null),
      website: z.url().max(300).optional().or(z.literal("")).transform((v) => v || null),
    }).safeParse(Object.fromEntries(form));
    if (!parsed.success) return { error: "invalid", nonce: Date.now() };
    await db.merchant.update({ where: { id: merchant.id }, data: parsed.data });
    await audit({ action: "merchant.updated", merchantId: merchant.id, userId: user.id, metadata: { fields: Object.keys(parsed.data) } });
    refresh();
    return { ok: true, nonce: Date.now() };
  } catch (e) {
    if (e instanceof ForbiddenError) return { error: "forbidden", nonce: Date.now() };
    throw e;
  }
}

export async function addMember(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  try {
    const { merchant, user } = await authorize("members:manage");
    const parsed = z.object({ email: z.email().transform((e) => e.toLowerCase().trim()), role: z.enum(ROLES as [Role, ...Role[]]) }).safeParse(Object.fromEntries(form));
    if (!parsed.success) return { error: "invalid", nonce: Date.now() };
    const { email, role } = parsed.data;

    let target = await db.user.findUnique({ where: { email } });
    let tempPassword: string | undefined;
    if (target) {
      const exists = await db.membership.findUnique({ where: { userId_merchantId: { userId: target.id, merchantId: merchant.id } } });
      if (exists) return { error: "memberExists", nonce: Date.now() };
    } else {
      // No email provider yet: create the account with a one-time temporary password shown to the inviter
      tempPassword = `Tmp-${randomToken(9)}`;
      target = await db.user.create({ data: { email, passwordHash: await bcrypt.hash(tempPassword, 12) } });
    }
    await db.membership.create({ data: { userId: target.id, merchantId: merchant.id, role } });
    await audit({ action: "member.added", merchantId: merchant.id, userId: user.id, target: email, metadata: { role } });
    refresh();
    return { ok: true, secret: tempPassword, nonce: Date.now() };
  } catch (e) {
    if (e instanceof ForbiddenError) return { error: "forbidden", nonce: Date.now() };
    throw e;
  }
}

async function ownersLeft(merchantId: string, excludingMembershipId: string) {
  return db.membership.count({ where: { merchantId, role: "OWNER", id: { not: excludingMembershipId } } });
}

export async function changeRole(form: FormData) {
  const { merchant, user } = await authorize("members:manage");
  const id = String(form.get("id"));
  const role = z.enum(ROLES as [Role, ...Role[]]).parse(form.get("role"));
  const m = await db.membership.findFirst({ where: { id, merchantId: merchant.id }, include: { user: true } });
  if (!m || m.role === role) return;
  if (m.role === "OWNER" && (await ownersLeft(merchant.id, m.id)) === 0) return; // keep at least one owner
  await db.membership.update({ where: { id }, data: { role } });
  await audit({ action: "member.role_changed", merchantId: merchant.id, userId: user.id, target: m.user.email, metadata: { from: m.role, to: role } });
  refresh();
}

export async function removeMember(form: FormData) {
  const { merchant, user } = await authorize("members:manage");
  const id = String(form.get("id"));
  const m = await db.membership.findFirst({ where: { id, merchantId: merchant.id }, include: { user: true } });
  if (!m) return;
  if (m.role === "OWNER" && (await ownersLeft(merchant.id, m.id)) === 0) return;
  await db.membership.delete({ where: { id } });
  await audit({ action: "member.removed", merchantId: merchant.id, userId: user.id, target: m.user.email });
  refresh();
}
