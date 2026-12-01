import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Check, Minus } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { buttonClass } from "@/components/ui/button";
import { Container, SectionHeading } from "@/components/site/section";
import { cn } from "@/lib/utils";

type Plan = { id: string; name: string; price: string | null; tx: string | null; desc: string; cta: string; features: string[] };
type Row = { label: string; values: (string | boolean)[] };

export async function generateMetadata({ params }: PageProps<"/[locale]/pricing">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pricing" });
  return { title: t("metaTitle"), description: t("subtitle") };
}

export default async function PricingPage({ params }: PageProps<"/[locale]/pricing">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("pricing");
  const plans = t.raw("plans") as Plan[];

  return (
    <>
      <Container className="py-20">
        <SectionHeading title={t("title")} body={t("subtitle")} />
        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {plans.map((p) => {
            const featured = p.id === "growth";
            return (
              <div
                key={p.id}
                className={cn("relative flex flex-col rounded-3xl border bg-card p-8", featured && "border-primary/50 shadow-xl shadow-primary/10 ring-1 ring-primary/30")}
              >
                {featured && (
                  <span className="brand-gradient absolute -top-3 start-8 rounded-full px-3 py-1 text-xs font-medium text-white">{t("popular")}</span>
                )}
                <h3 className="text-lg font-semibold">{p.name}</h3>
                <p className="mt-2 min-h-12 text-sm text-muted-foreground">{p.desc}</p>
                <div className="mt-6">
                  {p.price !== null ? (
                    <p className="flex items-baseline gap-2">
                      <span className="text-4xl font-bold tracking-tight">{p.price}</span>
                      <span className="text-sm text-muted-foreground">{locale === "ar" ? "ر.س" : "SAR"} {t("monthly")}</span>
                    </p>
                  ) : (
                    <p className="text-4xl font-bold tracking-tight">{t("custom")}</p>
                  )}
                  <p className="mt-1 h-5 text-sm text-muted-foreground">{p.tx && `+ ${p.tx} ${t("perTx")}`}</p>
                </div>
                <Link
                  href={p.id === "enterprise" ? "/contact" : "/signup"}
                  className={buttonClass({ variant: featured ? "primary" : "outline", className: "mt-7 w-full" })}
                >
                  {p.cta}
                </Link>
                <ul className="mt-8 space-y-3 text-sm">
                  {p.features.map((f) => (
                    <li key={f} className="flex gap-3"><Check className="size-4 shrink-0 translate-y-0.5 text-success" />{f}</li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </Container>

      <Container className="pb-20">
        <h2 className="text-center text-2xl font-semibold">{t("compare.title")}</h2>
        <div className="mt-8 overflow-x-auto rounded-2xl border bg-card">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="p-4 text-start font-medium">{t("compare.feature")}</th>
                {plans.map((p) => <th key={p.id} className="p-4 text-center font-semibold">{p.name}</th>)}
              </tr>
            </thead>
            <tbody>
              {(t.raw("compare.rows") as Row[]).map((r) => (
                <tr key={r.label} className="border-b last:border-0">
                  <td className="p-4 text-muted-foreground">{r.label}</td>
                  {r.values.map((v, i) => (
                    <td key={i} className="p-4 text-center">
                      {v === true ? <Check className="mx-auto size-4 text-success" aria-label="yes" />
                        : v === false ? <Minus className="mx-auto size-4 text-muted-foreground/50" aria-label="no" />
                        : v}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Container>

      <Container className="max-w-3xl pb-24">
        <h2 className="text-center text-2xl font-semibold">{t("faq.title")}</h2>
        <div className="mt-8 divide-y rounded-2xl border bg-card">
          {(t.raw("faq.items") as { q: string; a: string }[]).map((f) => (
            <details key={f.q} className="group p-6">
              <summary className="flex cursor-pointer list-none items-center justify-between font-medium">
                {f.q}
                <span className="text-muted-foreground transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 leading-relaxed text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
      </Container>
    </>
  );
}
