import { setRequestLocale, getTranslations } from "next-intl/server";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { LocaleSwitcher } from "@/components/locale-switcher";
import type { Locale } from "@/config/site";
import { db } from "@/lib/db";

// Phase 1 placeholder — replaced by the landing page in phase 2
export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("common");
  const payments = await db.payment.count();
  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col items-center justify-center gap-6 p-8 text-center">
      <div className="flex gap-2"><LocaleSwitcher /><ThemeToggle /></div>
      <Logo locale={locale as Locale} className="scale-150" />
      <p className="text-muted-foreground">{t("dbOk", { count: payments })}</p>
    </main>
  );
}
