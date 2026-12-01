"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { AuthError } from "next-auth";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { auth, signIn, signOut } from "@/auth";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export type AuthState = { error?: "invalid" | "rateLimited" | "emailTaken" | "weakPassword" | "required" | "terms" | "generic"; email?: string; name?: string; company?: string; terms?: boolean };

function dashboardPath(locale: string, next?: string | null) {
  // Only allow same-site relative paths (prevents open redirects)
  if (next && next.startsWith("/") && !next.startsWith("//") && /^\/(?:en\/)?dashboard/.test(next)) return next;
  return `${locale === "ar" ? "" : `/${locale}`}/dashboard`;
}

export async function loginAction(_prev: AuthState, form: FormData): Promise<AuthState> {
  const email = String(form.get("email") ?? "").toLowerCase().trim();
  const password = String(form.get("password") ?? "");
  const locale = String(form.get("locale") ?? "ar");
  if (!email || !password) return { error: "required", email };

  const ip = clientIp(await headers());
  if (!(await rateLimit(`login:${ip}:${email}`, 10, 15 * 60_000)).ok || !(await rateLimit(`login-ip:${ip}`, 30, 15 * 60_000)).ok) {
    return { error: "rateLimited", email };
  }

  try {
    await signIn("credentials", { email, password, redirect: false });
  } catch (e) {
    if (e instanceof AuthError) {
      const user = await db.user.findUnique({ where: { email }, select: { id: true } });
      if (user) await audit({ action: "auth.login_failed", userId: user.id });
      return { error: "invalid", email };
    }
    throw e;
  }
  const user = await db.user.findUnique({ where: { email }, include: { memberships: { take: 1 } } });
  await audit({ action: "auth.login", userId: user?.id, merchantId: user?.memberships[0]?.merchantId });
  redirect(dashboardPath(locale, form.get("next") as string | null));
}

const signupSchema = z.object({
  name: z.string().trim().min(2).max(100),
  company: z.string().trim().min(2).max(150),
  email: z.email().transform((e) => e.toLowerCase().trim()),
  password: z.string().min(8).max(200).regex(/[A-Za-z؀-ۿ]/).regex(/\d/),
});

export async function signupAction(_prev: AuthState, form: FormData): Promise<AuthState> {
  const raw = Object.fromEntries(form) as Record<string, string>;
  const keep = { email: raw.email, name: raw.name, company: raw.company, terms: !!raw.terms };
  const locale = raw.locale ?? "ar";
  if (!raw.terms) return { error: "terms", ...keep };

  const ip = clientIp(await headers());
  if (!(await rateLimit(`signup:${ip}`, 5, 60 * 60_000)).ok) return { error: "rateLimited", ...keep };

  const parsed = signupSchema.safeParse(raw);
  if (!parsed.success) {
    const pw = parsed.error.issues.some((i) => i.path[0] === "password");
    return { error: pw ? "weakPassword" : "required", ...keep };
  }
  const d = parsed.data;
  if (await db.user.findUnique({ where: { email: d.email } })) return { error: "emailTaken", ...keep };

  const user = await db.user.create({
    data: {
      email: d.email, name: d.name, locale, passwordHash: await bcrypt.hash(d.password, 12),
      memberships: { create: { role: "OWNER", merchant: { create: { name: d.company } } } },
    },
    include: { memberships: true },
  });
  await audit({ action: "auth.signup", userId: user.id, merchantId: user.memberships[0].merchantId });

  try {
    await signIn("credentials", { email: d.email, password: d.password, redirect: false });
  } catch (e) {
    if (e instanceof AuthError) return { error: "generic", ...keep };
    throw e;
  }
  redirect(dashboardPath(locale));
}

export async function logoutAction(form: FormData) {
  const locale = String(form.get("locale") ?? "ar");
  const session = await auth();
  if (session?.user?.id) await audit({ action: "auth.logout", userId: session.user.id });
  await signOut({ redirectTo: `${locale === "ar" ? "" : `/${locale}`}/login` });
}
