import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeft, ArrowRight, CircleCheck, CircleX, Route } from "lucide-react";
import { requireMerchant } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { fmtDate, fmtMoney } from "@/lib/format";
import { gatewayLabel, methodLabel } from "@/lib/gateways-meta";
import { Link } from "@/i18n/navigation";
import { Badge, Card, PageHeader, StatusBadge } from "@/components/dashboard/ui";
import type { Locale } from "@/config/site";
import { cn } from "@/lib/utils";
import { fmtPercent } from "@/lib/format";
import type { Decision } from "@/lib/routing/engine";

export default async function PaymentDetail({ params }: PageProps<"/[locale]/dashboard/payments/[id]">) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const l = locale as Locale;
  const { merchant } = await requireMerchant();
  const t = await getTranslations("dash");

  // Scope by merchant: another merchant's payment ID is a 404, not a leak
  const p = await db.payment.findFirst({
    where: { id, merchantId: merchant.id },
    include: { attempts: { orderBy: { sequence: "asc" } }, refunds: { orderBy: { createdAt: "asc" } } },
  });
  if (!p) notFound();

  const Back = l === "ar" ? ArrowRight : ArrowLeft;
  const decision = p.routingDecision as Decision | null;
  const rows: [string, React.ReactNode][] = [
    [t("payments.amount"), <span key="a" className="font-semibold">{fmtMoney(p.amount, l)}</span>],
    [t("payments.fee"), fmtMoney(p.fee, l)],
    [t("payments.net"), fmtMoney(p.status === "FAILED" || p.status === "PENDING" ? 0 : p.amount - p.fee - p.refundedAmount, l)],
    [t("payments.method"), methodLabel[p.method][l]],
    [t("payments.gateway"), p.gateway ? gatewayLabel[p.gateway][l] : "—"],
    [t("payments.reference"), <span key="r" className="font-mono text-xs">{p.reference ?? "—"}</span>],
    [t("payments.gatewayId"), <span key="g" className="font-mono text-xs" dir="ltr">{p.gatewayPaymentId ?? "—"}</span>],
    [t("payments.customer"), <span key="c" dir="ltr">{p.customerEmail ?? "—"}</span>],
    [t("payments.description"), p.description ?? "—"],
    [t("payments.idempotencyKey"), <span key="i" className="font-mono text-xs break-all" dir="ltr">{p.idempotencyKey ?? "—"}</span>],
    [t("payments.created"), fmtDate(p.createdAt, l)],
  ];

  return (
    <>
      <Link href="/dashboard/payments" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <Back className="size-4" /> {t("payments.back")}
      </Link>
      <PageHeader
        title={`${t("payments.detailTitle")} · ${p.reference ?? p.id.slice(0, 10)}`}
        subtitle={p.id}
        actions={<StatusBadge status={p.status} label={t(`status.${p.status}`)} />}
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <Card>
          <dl className="divide-y text-sm">
            {rows.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 px-5 py-3">
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="text-end tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
        </Card>
        <div className="space-y-6">
          <Card title={<span className="inline-flex items-center gap-2"><Route className="size-4 text-primary" />{t("payments.routing")}</span>}>
            {decision ? (
              <div className="space-y-3 px-5 py-4 text-sm">
                <p className="flex flex-wrap items-center gap-2">
                  <Badge tone="primary">{t(`routing.strategies.${decision.strategy}`)}</Badge>
                  <span className="text-muted-foreground">{decision.ruleName ?? t("payments.defaultRule")}</span>
                </p>
                <table className="w-full text-xs">
                  <thead><tr className="text-muted-foreground">
                    <th className="py-1.5 text-start font-medium">#</th><th className="py-1.5 text-start font-medium">{t("payments.gateway")}</th>
                    <th className="py-1.5 text-start font-medium">{t("payments.fee")}</th><th className="py-1.5 text-start font-medium">{t("payments.successRate")}</th>
                  </tr></thead>
                  <tbody>
                    {decision.order.map((g, i) => {
                      const c = decision.candidates.find((x) => x.gateway === g);
                      return (
                        <tr key={g} className={cn("border-t", i === 0 && "font-semibold")}>
                          <td className="py-1.5">{i === 0 ? "★" : i + 1}</td>
                          <td className="py-1.5">{gatewayLabel[g][l]}</td>
                          <td className="py-1.5 tabular-nums">{c?.fee != null ? fmtMoney(c.fee, l) : "—"}</td>
                          <td className="py-1.5 tabular-nums">{c ? fmtPercent(c.successRate, l) : "—"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                <p className="text-xs text-muted-foreground" dir="ltr">{p.routingReason}</p>
              </div>
            ) : (
              <p className="px-5 py-4 text-sm leading-relaxed">{p.routingReason ?? "—"}</p>
            )}
          </Card>
          <Card title={t("payments.attempts")}>
            <ol className="relative space-y-0 px-5 py-4">
              {p.attempts.map((a, i) => (
                <li key={a.id} className="relative flex gap-4 pb-6 last:pb-0">
                  {i < p.attempts.length - 1 && <span className="absolute start-[11px] top-7 h-[calc(100%-1.5rem)] w-px bg-border" />}
                  {a.status === "SUCCEEDED"
                    ? <CircleCheck className="size-6 shrink-0 text-success" />
                    : <CircleX className="size-6 shrink-0 text-danger" />}
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="flex flex-wrap items-center gap-2 font-medium">
                      {t("payments.attemptN", { n: a.sequence })} · {gatewayLabel[a.gateway][l]}
                      {a.sequence > 1 && <Badge tone="warning">{t("payments.failover")}</Badge>}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {fmtDate(a.createdAt, l)} · {t("payments.latency")}: <span dir="ltr">{a.latencyMs ?? "—"} ms</span>
                      {a.fee > 0 && <> · {t("payments.fee")}: {fmtMoney(a.fee, l)}</>}
                    </p>
                    {a.errorCode && (
                      <p className={cn("mt-2 rounded-lg bg-danger/10 px-2.5 py-1.5 font-mono text-xs text-danger")} dir="ltr">
                        {a.errorCode}: {a.errorMessage}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </Card>
          {p.refunds.length > 0 && (
            <Card title={t("payments.refunds")}>
              <ul className="divide-y text-sm">
                {p.refunds.map((r) => (
                  <li key={r.id} className="flex justify-between px-5 py-3">
                    <span className="text-muted-foreground">{fmtDate(r.createdAt, l)} · {r.reason}</span>
                    <span className="font-medium tabular-nums">− {fmtMoney(r.amount, l)}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
