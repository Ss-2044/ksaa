import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { LoginForm } from "./login-form";

export async function generateMetadata({ params }: PageProps<"/[locale]/login">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "auth" });
  return { title: t("login"), robots: { index: false } };
}

export default async function LoginPage({ params, searchParams }: PageProps<"/[locale]/login">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("auth");
  const next = (await searchParams).next;
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight">{t("loginTitle")}</h1>
      <p className="mt-2 text-muted-foreground">{t("loginSubtitle")}</p>
      <div className="mt-8"><LoginForm next={typeof next === "string" ? next : undefined} /></div>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        {t("noAccount")} <Link href="/signup" className="font-medium text-primary hover:underline">{t("signup")}</Link>
      </p>
      {process.env.NODE_ENV !== "production" || process.env.SHOW_DEMO_LOGIN === "true" ? (
        <p dir="auto" className="mt-8 rounded-xl border border-dashed p-3 text-center text-xs text-muted-foreground">
          {t("demoHint", { email: "demo@daflow.sa", password: "Demo@12345" })}
        </p>
      ) : null}
    </>
  );
}
