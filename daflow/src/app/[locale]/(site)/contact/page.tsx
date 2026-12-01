import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Clock, Mail, Sparkles } from "lucide-react";
import { Container } from "@/components/site/section";
import { siteConfig } from "@/config/site";
import { ContactForm } from "./contact-form";

export async function generateMetadata({ params }: PageProps<"/[locale]/contact">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "contact" });
  return { title: t("metaTitle"), description: t("subtitle") };
}

export default async function ContactPage({ params, searchParams }: PageProps<"/[locale]/contact">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("contact");
  const type = (await searchParams).type;
  const items = [
    { icon: Mail, title: t("side.emailTitle"), value: siteConfig.supportEmail, ltr: true },
    { icon: Sparkles, title: t("side.salesTitle"), value: siteConfig.salesEmail, ltr: true },
    { icon: Clock, title: t("side.hoursTitle"), value: t("side.hours") },
  ];
  return (
    <Container className="grid gap-12 py-20 lg:grid-cols-[1fr_1.4fr]">
      <div>
        <h1 className="text-4xl font-bold tracking-tight">{t("title")}</h1>
        <p className="mt-5 text-lg leading-relaxed text-muted-foreground">{t("subtitle")}</p>
        <ul className="mt-10 space-y-6">
          {items.map(({ icon: Icon, title, value, ltr }) => (
            <li key={title} className="flex gap-4">
              <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Icon className="size-5" /></div>
              <div>
                <p className="text-sm text-muted-foreground">{title}</p>
                <p className="font-medium" dir={ltr ? "ltr" : undefined}>{value}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <ContactForm defaultType={typeof type === "string" && ["demo", "sales", "support"].includes(type) ? type : "demo"} />
    </Container>
  );
}
