import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { SignupForm } from "./signup-form";

export async function generateMetadata({ params }: PageProps<"/[locale]/signup">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "auth" });
  return { title: t("signup") };
}

export default async function SignupPage({ params }: PageProps<"/[locale]/signup">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("auth");
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight">{t("signupTitle")}</h1>
      <p className="mt-2 text-muted-foreground">{t("signupSubtitle")}</p>
      <div className="mt-8"><SignupForm /></div>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        {t("haveAccount")} <Link href="/login" className="font-medium text-primary hover:underline">{t("login")}</Link>
      </p>
    </>
  );
}
