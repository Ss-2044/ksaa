"use client";
import { useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

export function LocaleSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const next = locale === "ar" ? "en" : "ar";
  return (
    <Link
      href={pathname}
      locale={next}
      className="inline-flex h-9 items-center rounded-lg border bg-card px-3 text-sm text-muted-foreground transition hover:text-foreground"
    >
      {next === "en" ? "English" : "العربية"}
    </Link>
  );
}
