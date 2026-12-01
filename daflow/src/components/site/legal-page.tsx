import { getLocale, getTranslations } from "next-intl/server";
import { TriangleAlert } from "lucide-react";
import { siteConfig, type Locale } from "@/config/site";
import { Container } from "./section";

export async function LegalPage({ doc }: { doc: "privacy" | "terms" }) {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("legal");
  const name = siteConfig.name[locale];
  const sections = t.raw(`${doc}.sections`) as { h: string; p: string }[];
  return (
    <Container className="max-w-3xl py-20">
      <h1 className="text-4xl font-bold tracking-tight">{t(`${doc}.title`)}</h1>
      <p className="mt-3 text-sm text-muted-foreground">{t("updated")}: 2026-12-01</p>
      <p className="mt-8 flex gap-3 rounded-xl border border-warning/30 bg-warning/10 p-4 text-sm">
        <TriangleAlert className="size-5 shrink-0 text-warning" /> {t("draft")}
      </p>
      <div className="mt-10 space-y-8">
        {sections.map((s, i) => (
          <section key={s.h}>
            <h2 className="text-xl font-semibold">{i + 1}. {s.h}</h2>
            <p className="mt-3 leading-loose text-muted-foreground">{s.p.replaceAll("{name}", name)}</p>
          </section>
        ))}
      </div>
    </Container>
  );
}
