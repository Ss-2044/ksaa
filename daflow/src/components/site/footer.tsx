import { getLocale, getTranslations } from "next-intl/server";
import { ShieldCheck } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Logo } from "@/components/brand/logo";
import { siteConfig, type Locale } from "@/config/site";
import { Container } from "./section";

export async function SiteFooter() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations();
  const cols = [
    { title: t("footer.product"), links: [["/#features", t("nav.features")], ["/pricing", t("nav.pricing")], ["/developers", t("nav.developers")]] },
    { title: t("footer.company"), links: [["/contact", t("nav.contact")], ["/contact", t("common.requestDemo")]] },
    { title: t("footer.legal"), links: [["/privacy", t("footer.privacy")], ["/terms", t("footer.terms")]] },
  ];
  return (
    <footer className="border-t bg-card/50">
      <Container className="grid gap-10 py-14 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div className="max-w-xs">
          <Logo locale={locale} />
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{t("footer.about")}</p>
          <p className="mt-4 inline-flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="size-4 text-success" /> {t("footer.noCardData")}
          </p>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <h3 className="text-sm font-semibold">{c.title}</h3>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              {c.links.map(([href, label]) => (
                <li key={label}><Link href={href} className="hover:text-foreground">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </Container>
      <Container className="border-t py-6 text-xs text-muted-foreground">
        © {new Date().getFullYear()} {siteConfig.name[locale]}. {t("footer.rights")}
      </Container>
    </footer>
  );
}
