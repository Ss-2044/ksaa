import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeft, ArrowRight, ChartColumn, CodeXml, Lock, Percent, Route, ShieldCheck, TrendingDown, Puzzle, CircleX } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { buttonClass } from "@/components/ui/button";
import { Container, SectionHeading } from "@/components/site/section";
import { FlowDiagram } from "@/components/site/flow-diagram";
import { gatewayLabel, GATEWAYS } from "@/lib/gateways-meta";
import type { Locale } from "@/config/site";

const featureIcons = { route: Route, shield: ShieldCheck, chart: ChartColumn, percent: Percent, code: CodeXml, lock: Lock } as const;
const problemIcons = [TrendingDown, Puzzle, CircleX];

type Item = { title: string; body: string; icon?: keyof typeof featureIcons };

export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const l = locale as Locale;
  const t = await getTranslations("home");
  const Arrow = l === "ar" ? ArrowLeft : ArrowRight;

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute -top-40 start-1/2 size-[42rem] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl rtl:translate-x-1/2" />
        <div aria-hidden className="pointer-events-none absolute -bottom-40 end-0 size-[30rem] rounded-full bg-accent/10 blur-3xl" />
        <Container className="relative grid items-center gap-14 py-16 sm:py-24 lg:grid-cols-[1.05fr_1fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs text-muted-foreground">
              <span className="size-1.5 rounded-full bg-accent" />
              {t("badge")}
            </span>
            <h1 className="mt-6 text-4xl font-bold leading-[1.15] tracking-tight text-balance sm:text-5xl lg:text-6xl">
              {t("title1")} <span className="brand-text sm:block">{t("title2")}</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground text-pretty">{t("subtitle")}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/signup" className={buttonClass({ size: "lg" })}>
                {t("ctaPrimary")} <Arrow className="size-4" />
              </Link>
              <Link href="/contact" className={buttonClass({ size: "lg", variant: "outline" })}>{t("ctaSecondary")}</Link>
            </div>
            <p className="mt-5 text-sm text-muted-foreground">{t("heroNote")}</p>
          </div>
          <FlowDiagram locale={l} labels={{ store: t("diagram.store"), engine: t("diagram.engine"), chosen: t("diagram.chosen") }} />
        </Container>
      </section>

      {/* Gateways strip */}
      <section className="border-y bg-card/40">
        <Container className="flex flex-wrap items-center justify-center gap-x-12 gap-y-4 py-8">
          <span className="text-sm text-muted-foreground">{t("gateways.title")}</span>
          {GATEWAYS.map((g) => (
            <span key={g} className="text-xl font-semibold tracking-tight text-foreground/70" dir="ltr">{gatewayLabel[g].en}</span>
          ))}
          <span className="text-sm text-muted-foreground">+ {t("gateways.soon")}</span>
        </Container>
      </section>

      {/* Problem */}
      <section className="py-24">
        <Container>
          <SectionHeading eyebrow={t("problem.eyebrow")} title={t("problem.title")} />
          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {(t.raw("problem.items") as Item[]).map((item, i) => {
              const Icon = problemIcons[i];
              return (
                <div key={item.title} className="rounded-2xl border bg-card p-7">
                  <div className="grid size-11 place-items-center rounded-xl bg-danger/10 text-danger"><Icon className="size-5" /></div>
                  <h3 className="mt-5 text-lg font-semibold">{item.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted-foreground">{item.body}</p>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      {/* Solution */}
      <section className="pb-8">
        <Container>
          <div className="brand-gradient relative overflow-hidden rounded-3xl px-8 py-14 text-white sm:px-14">
            <div aria-hidden className="absolute -end-20 -top-20 size-72 rounded-full bg-white/10 blur-2xl" />
            <p className="text-sm font-semibold text-white/80">{t("solution.eyebrow")}</p>
            <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{t("solution.title")}</h2>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/85">{t("solution.body")}</p>
          </div>
        </Container>
      </section>

      {/* Features */}
      <section id="features" className="scroll-mt-20 py-24">
        <Container>
          <SectionHeading eyebrow={t("features.eyebrow")} title={t("features.title")} />
          <div className="mt-14 grid gap-px overflow-hidden rounded-3xl border bg-border sm:grid-cols-2 lg:grid-cols-3">
            {(t.raw("features.items") as Item[]).map((f) => {
              const Icon = featureIcons[f.icon!];
              return (
                <div key={f.title} className="bg-card p-8">
                  <div className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary"><Icon className="size-5" /></div>
                  <h3 className="mt-5 text-lg font-semibold">{f.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted-foreground">{f.body}</p>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      {/* How it works */}
      <section id="how" className="scroll-mt-20 border-y bg-card/40 py-24">
        <Container>
          <SectionHeading eyebrow={t("how.eyebrow")} title={t("how.title")} />
          <ol className="mt-14 grid gap-8 md:grid-cols-3">
            {(t.raw("how.steps") as Item[]).map((s, i) => (
              <li key={s.title} className="relative">
                <span className="brand-gradient grid size-10 place-items-center rounded-full text-sm font-bold text-white">{i + 1}</span>
                <h3 className="mt-5 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">{s.body}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Stats */}
      <section className="py-24">
        <Container>
          <SectionHeading eyebrow={t("stats.eyebrow")} title={t("stats.title")} />
          <dl className="mt-14 grid grid-cols-2 gap-5 lg:grid-cols-4">
            {(t.raw("stats.items") as { value: string; label: string }[]).map((s) => (
              <div key={s.label} className="rounded-2xl border bg-card p-5 text-center sm:p-7">
                <dd className="brand-text whitespace-nowrap text-3xl font-bold tracking-tight sm:text-4xl" dir={/[\u0600-\u06FF]/.test(s.value) ? "rtl" : "ltr"}>{s.value}</dd>
                <dt className="mt-2 text-sm text-muted-foreground">{s.label}</dt>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-center text-xs text-muted-foreground">* {t("stats.note")}</p>
        </Container>
      </section>

      {/* CTA */}
      <section className="pb-24">
        <Container>
          <div className="rounded-3xl border bg-card px-8 py-14 text-center sm:px-14">
            <h2 className="mx-auto max-w-2xl text-3xl font-semibold tracking-tight text-balance">{t("cta.title")}</h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-muted-foreground">{t("cta.body")}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/signup" className={buttonClass({ size: "lg" })}>{t("ctaPrimary")}</Link>
              <Link href="/contact" className={buttonClass({ size: "lg", variant: "outline" })}>{t("ctaSecondary")}</Link>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
