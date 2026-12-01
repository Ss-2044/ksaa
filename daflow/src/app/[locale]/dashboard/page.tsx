import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeftRight } from "lucide-react";
import { requireMerchant } from "@/lib/auth/session";
import { overview } from "@/lib/dashboard/analytics";
import { parseRange, rangeBounds } from "@/lib/dashboard/range";
import { fmtDate, fmtMoney, fmtNumber, fmtPercent } from "@/lib/format";
import { gatewayLabel, methodLabel } from "@/lib/gateways-meta";
import { db } from "@/lib/db";
import { Link } from "@/i18n/navigation";
import { buttonClass } from "@/components/ui/button";
import { Card, EmptyState, GATEWAY_COLOR, Kpi, PageHeader, StatusBadge, tdClass, thClass } from "@/components/dashboard/ui";
import { RangeTabs } from "@/components/dashboard/range-tabs";
import { BarList } from "@/components/dashboard/bar-list";
import { SuccessChart, VolumeChart } from "@/components/dashboard/charts";
import type { Locale } from "@/config/site";

function delta(cur: number, prev: number, locale: string, higherIsGood = true) {
  if (!prev) return null;
  const d = (cur - prev) / prev;
  return { text: `${d >= 0 ? "▲" : "▼"} ${fmtPercent(Math.abs(d), locale)}`, good: higherIsGood ? d >= 0 : d <= 0 };
}

export default async function OverviewPage({ params, searchParams }: PageProps<"/[locale]/dashboard">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const l = locale as Locale;
  const { merchant } = await requireMerchant();
  const t = await getTranslations("dash");
  const range = parseRange((await searchParams).range);
  const { from, to, prevFrom } = rangeBounds(range);
  const [o, recent] = await Promise.all([
    overview(merchant.id, from, to, prevFrom),
    db.payment.findMany({ where: { merchantId: merchant.id }, orderBy: { createdAt: "desc" }, take: 6 }),
  ]);

  if (o.cur.count === 0 && recent.length === 0) {
    return (
      <>
        <PageHeader title={t("overview.title")} subtitle={t("overview.subtitle")} />
        <Card>
          <EmptyState icon={<ArrowLeftRight className="size-5" />} title={t("overview.emptyTitle")} body={t("overview.emptyBody")}>
            <Link href="/dashboard/gateways" className={buttonClass()}>{t("overview.connectGateway")}</Link>
            <Link href="/dashboard/developers" className={buttonClass({ variant: "outline" })}>{t("overview.createKey")}</Link>
          </EmptyState>
        </Card>
      </>
    );
  }

  const rate = o.cur.count ? o.cur.ok / o.cur.count : 0;
  const prevRate = o.prev.count ? o.prev.ok / o.prev.count : 0;
  const totalGw = o.byGateway.reduce((a, g) => a + g.volume, 0) || 1;
  const totalM = o.byMethod.reduce((a, m) => a + m.volume, 0) || 1;

  return (
    <>
      <PageHeader title={t("overview.title")} subtitle={t("overview.subtitle")} actions={<RangeTabs current={range} path="/dashboard" />} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
        <Kpi label={t("overview.volume")} value={fmtMoney(o.cur.volume, l, false, true)} delta={delta(o.cur.volume, o.prev.volume, l)}
          hint={t("overview.avgTicket", { amount: fmtMoney(o.cur.ok ? o.cur.volume / o.cur.ok : 0, l) })} />
        <Kpi label={t("overview.count")} value={fmtNumber(o.cur.count, l)} delta={delta(o.cur.count, o.prev.count, l)} />
        <Kpi label={t("overview.successRate")} value={fmtPercent(rate, l)}
          delta={prevRate ? { text: `${rate >= prevRate ? "▲" : "▼"} ${fmtNumber(Math.abs(rate - prevRate) * 100, l)} pp`, good: rate >= prevRate } : null}
          hint={t("overview.recovered", { count: fmtNumber(o.recovered, l) })} />
        <Kpi label={t("overview.fees")} value={fmtMoney(o.cur.fees, l, false, true)} delta={delta(o.cur.fees, o.prev.fees, l, false)}
          hint={t("overview.effectiveRate", { rate: fmtPercent(o.cur.volume ? o.cur.fees / o.cur.volume : 0, l, 2) })} />
        <Kpi tone="brand" label={t("overview.savings")} value={fmtMoney(o.savings, l, false, true)}
          hint={o.bestSingle ? t("overview.savingsHint", { gateway: gatewayLabel[o.bestSingle.provider][l] }) : undefined} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card title={t("overview.volumeChart")}><div className="p-4"><VolumeChart data={o.daily} locale={l} /></div></Card>
        <Card title={t("overview.successChart")}><div className="p-4"><SuccessChart data={o.daily} locale={l} /></div></Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title={t("overview.byGateway")}>
          <div className="p-5">
            <BarList rows={o.byGateway.map((g) => ({
              key: g.gateway, label: gatewayLabel[g.gateway][l], color: GATEWAY_COLOR[g.gateway],
              value: fmtMoney(g.volume, l, true), share: g.volume / totalGw,
            }))} />
          </div>
        </Card>
        <Card title={t("overview.byMethod")}>
          <div className="p-5">
            <BarList rows={o.byMethod.map((m) => ({
              key: m.method, label: methodLabel[m.method][l],
              value: fmtMoney(m.volume, l, true), share: m.volume / totalM,
            }))} />
          </div>
        </Card>
      </div>

      <Card className="mt-6" title={t("overview.recent")} actions={<Link href="/dashboard/payments" className="text-sm text-primary hover:underline">{t("overview.viewAll")}</Link>}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b">
              <th className={thClass}>{t("payments.date")}</th><th className={thClass}>{t("payments.reference")}</th>
              <th className={thClass}>{t("payments.amount")}</th><th className={thClass}>{t("payments.method")}</th>
              <th className={thClass}>{t("payments.gateway")}</th><th className={thClass}>{t("payments.status")}</th>
            </tr></thead>
            <tbody>
              {recent.map((p) => (
                <tr key={p.id} className="border-b last:border-0 hover:bg-muted/40">
                  <td className={`${tdClass} text-muted-foreground`}>{fmtDate(p.createdAt, l)}</td>
                  <td className={tdClass}><Link href={`/dashboard/payments/${p.id}`} className="font-mono text-xs text-primary hover:underline">{p.reference ?? p.id.slice(0, 8)}</Link></td>
                  <td className={`${tdClass} font-medium tabular-nums`}>{fmtMoney(p.amount, l)}</td>
                  <td className={tdClass}>{methodLabel[p.method][l]}</td>
                  <td className={tdClass}>{p.gateway ? gatewayLabel[p.gateway][l] : "—"}</td>
                  <td className={tdClass}><StatusBadge status={p.status} label={t(`status.${p.status}`)} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
