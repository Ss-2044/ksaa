import { NextResponse, type NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

const intl = createMiddleware(routing);

const SESSION_COOKIES = ["authjs.session-token", "__Secure-authjs.session-token"];
const PROTECTED = /^\/(?:en\/)?dashboard(?:\/|$)/;

export default function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  // Optimistic check only (cookie presence). The real session check happens server-side in the dashboard layout.
  if (PROTECTED.test(pathname) && !SESSION_COOKIES.some((c) => req.cookies.has(c))) {
    const prefix = pathname.startsWith("/en/") || pathname === "/en/dashboard" ? "/en" : "";
    const url = new URL(`${prefix}/login`, req.url);
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  return intl(req);
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
