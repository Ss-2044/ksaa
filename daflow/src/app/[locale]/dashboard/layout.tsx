import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LogOut } from "lucide-react";
import { requireMerchant } from "@/lib/auth/session";
import { logoutAction } from "@/app/[locale]/(auth)/actions";
import { Sidebar } from "@/components/dashboard/sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { siteConfig, type Locale } from "@/config/site";

export const metadata: Metadata = { robots: { index: false } };

export default async function DashboardLayout({ children, params }: LayoutProps<"/[locale]/dashboard">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { user, merchant, role } = await requireMerchant();
  const t = await getTranslations("dash");
  return (
    <div className="flex min-h-dvh">
      <Sidebar brand={siteConfig.name[locale as Locale]} merchant={merchant.name} />
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background/80 px-5 backdrop-blur sm:px-8">
          <span className="rounded-full bg-warning/10 px-2.5 py-1 text-xs font-medium text-warning">{t("nav.sandbox")}</span>
          <div className="ms-auto flex items-center gap-2">
            <div className="hidden text-end text-xs sm:block">
              <p className="font-medium">{user.name ?? user.email}</p>
              <p className="text-muted-foreground">{t(`settings.roles.${role}`)}</p>
            </div>
            <LocaleSwitcher />
            <ThemeToggle />
            <form action={logoutAction}>
              <input type="hidden" name="locale" value={locale} />
              <button type="submit" title={t("nav.logout")} aria-label={t("nav.logout")} className="inline-flex size-9 items-center justify-center rounded-lg border bg-card text-muted-foreground hover:text-foreground">
                <LogOut className="size-4 rtl:-scale-x-100" />
              </button>
            </form>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8">{children}</main>
      </div>
    </div>
  );
}
