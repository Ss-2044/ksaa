import { getTranslations, setRequestLocale } from "next-intl/server";
import { CircleCheck } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { LocaleSwitcher } from "@/components/locale-switcher";
import type { Locale } from "@/config/site";

export default async function AuthLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("auth");
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="flex flex-col p-6 sm:p-10">
        <div className="flex items-center justify-between">
          <Link href="/"><Logo locale={locale as Locale} /></Link>
          <div className="flex gap-2"><LocaleSwitcher /><ThemeToggle /></div>
        </div>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">{children}</div>
      </div>
      <div className="brand-gradient relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-end lg:p-14">
        <div aria-hidden className="absolute -end-24 -top-24 size-96 rounded-full bg-white/10 blur-3xl" />
        <h2 className="max-w-md text-4xl font-semibold leading-tight text-white">{t("panelTitle")}</h2>
        <ul className="mt-8 space-y-3 text-white/90">
          {(t.raw("panelPoints") as string[]).map((p) => (
            <li key={p} className="flex items-center gap-3"><CircleCheck className="size-5" />{p}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
