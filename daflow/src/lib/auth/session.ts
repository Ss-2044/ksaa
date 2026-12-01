import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { can, type Action } from "./permissions";

export class ForbiddenError extends Error {
  constructor() { super("forbidden"); }
}

/** Current user + their merchant + role. Redirects to /login when signed out. Cached per request. */
export const requireMerchant = cache(async () => {
  const session = await auth();
  const locale = await getLocale();
  const loginPath = `${locale === "ar" ? "" : `/${locale}`}/login`;
  if (!session?.user?.id) redirect(loginPath);

  const membership = await db.membership.findFirst({
    where: { userId: session.user.id },
    include: { merchant: true, user: { select: { id: true, email: true, name: true } } },
    orderBy: { createdAt: "asc" },
  });
  if (!membership) redirect(loginPath);

  return { user: membership.user, merchant: membership.merchant, role: membership.role };
});

/** For server actions: ensure the user may perform `action`. */
export async function authorize(action: Action) {
  const ctx = await requireMerchant();
  if (!can(ctx.role, action)) throw new ForbiddenError();
  return ctx;
}
