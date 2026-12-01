import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { buttonClass } from "@/components/ui/button";
import { Container } from "./section";
import { MobileNav } from "./mobile-nav";
import type { Locale } from "@/config/site";

export async function SiteHeader() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations();
  const links = [
    { href: "/#features", label: t("nav.features") },
    { href: "/#how", label: t("nav.howItWorks") },
    { href: "/pricing", label: t("nav.pricing") },
    { href: "/developers", label: t("nav.developers") },
    { href: "/contact", label: t("nav.contact") },
  ];
  return (
    <header className="sticky top-0 z-40 border-b border-transparent bg-background/75 backdrop-blur-lg supports-[backdrop-filter]:bg-background/60">
      <Container className="flex h-16 items-center gap-6">
        <Link href="/" aria-label="home"><Logo locale={locale} /></Link>
        <nav className="hidden flex-1 items-center gap-1 lg:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="rounded-lg px-3 py-2 text-sm text-muted-foreground transition hover:text-foreground">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ms-auto hidden items-center gap-2 lg:flex">
          <LocaleSwitcher />
          <ThemeToggle />
          <Link href="/login" className={buttonClass({ variant: "ghost", size: "sm" })}>{t("common.login")}</Link>
          <Link href="/signup" className={buttonClass({ size: "sm" })}>{t("common.getStarted")}</Link>
        </div>
        <MobileNav links={links} login={t("common.login")} start={t("common.getStarted")} menu={t("common.menu")} />
      </Container>
    </header>
  );
}
