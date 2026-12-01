import { getTranslations, setRequestLocale } from "next-intl/server";
import { Info } from "lucide-react";
import { daysAgo } from "@/lib/dashboard/range";
import { requireMerchant } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { singleGatewayCosts } from "@/lib/dashboard/analytics";
import { feeTable } from "@/lib/dashboard/fees";
import { calcFee } from "@/lib/money";
import { bps, fmtMoney, fmtNumber, fmtPercent } from "@/lib/format";
import { GATEWAYS, gatewayLabel, METHODS, methodLabel } from "@/lib/gateways-meta";
import { Badge, Card, GATEWAY_COLOR, PageHeader, tdClass, thClass } from "@/components/dashboard/ui";
import { BarList } from "@/components/dashboard/bar-list";
import type { Locale } from "@/config/site";
import { cn } from "@/lib/utils";

export default async function FeesPage({ params }: PageProps<"/[locale]/dashboard/fees">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const l = locale as Locale;
  const { merchant } = await requireMerchant();
  const t = await getTranslations("dash");
  const from = daysAgo(90);
  const ok = { notIn: ["FAILED", "PENDING"] as ("FAILED" | "PENDING")[] };

  const [table, byMethod, byGateway, singles] = await Promise.all([
    feeTable(merchant.id),
    db.payment.groupBy({ by: ["method"], where: { merchantId: merchant.id, createdAt: { gte: from }, status: ok }, _avg: { amount: true } }),
    db.payment.groupBy({ by: ["gateway"], where: { merchantId: merchant.id, createdAt: { gte: from }, status: ok }, _sum: { fee: true, amount: true }, _count: true }),
    singleGatewayCosts(merchant.id, from, new Date()),
  ]);
  const avg = Object.fromEntries(byMethod.map((m) => [m.method, Math.round(m._avg.amount ?? 0)])) as Partial<Record<(typeof METHODS)[number], number>>;
  const actualFees = byGateway.reduce((a, g) => a + (g._sum.fee ?? 0), 0);
  const maxCost = Math.max(...singles.map((s) => s.cost), actualFees, 1);

  return (
    <>
      <PageHeader title={t("fees.title")} subtitle={t("fees.subtitle")} />

      <Card title={t("fees.matrix")}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b">
              <th className={thClass}>{t("payments.method")}</th>
              {GATEWAYS.map((g) => (
                <th key={g} className={thClass}>
                  <span className="inline-flex items-center gap-2"><span className="size-2.5 rounded-full" style={{ background: GATEWAY_COLOR[g] }} />{gatewayLabel[g][l]}</span>
                </th>
              ))}
            </tr></thead>
            <tbody>
              {METHODS.map((m) => {
                const ticket = avg[m] ?? 20000;
                const costs = GATEWAYS.map((g) => (table[g][m] ? calcFee(ticket, table[g][m]!) : Infinity));
                const min = Math.min(...costs);
                return (
                  <tr key={m} className="border-b last:border-0 align-top">
                    <td className={tdClass}>
                      <p className="font-medium">{methodLabel[m][l]}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{t("fees.perTx", { amount: fmtMoney(ticket, l) })}</p>
                    </td>
                    {GATEWAYS.map((g, i) => {
                      const r = table[g][m];
                      const best = costs[i] === min;
                      return (
                        <td key={g} className={cn(tdClass, best && "bg-success/5")}>
                          {r ? (
                            <>
                              <p className="font-mono text-xs" dir="ltr">{bps(r.percentBps, l)}{r.fixedFee ? ` + ${(r.fixedFee / 100).toFixed(2)}` : ""}</p>
                              {r.capFee != null && <p className="text-xs text-muted-foreground">{t("fees.cap", { cap: fmtMoney(r.capFee, l) })}</p>}
                              <p className="mt-1.5 flex items-center gap-2 font-semibold tabular-nums">
                                {fmtMoney(costs[i], l)} {best && <Badge tone="success">{t("fees.cheapest")}</Badge>}
                              </p>
                            </>
                          ) : "—"}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="flex gap-2 border-t bg-muted/40 px-5 py-3 text-xs text-muted-foreground"><Info className="size-4 shrink-0" />{t("fees.disclaimer")}</p>
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title={t("fees.actualTitle")}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b">
                <th className={thClass}>{t("payments.gateway")}</th><th className={thClass}>{t("fees.count")}</th>
                <th className={thClass}>{t("fees.volume")}</th><th className={thClass}>{t("fees.paid")}</th><th className={thClass}>{t("fees.rate")}</th>
              </tr></thead>
              <tbody>
                {byGateway.filter((g) => g.gateway).map((g) => (
                  <tr key={g.gateway} className="border-b last:border-0">
                    <td className={tdClass}><span className="inline-flex items-center gap-2"><span className="size-2.5 rounded-full" style={{ background: GATEWAY_COLOR[g.gateway!] }} />{gatewayLabel[g.gateway!][l]}</span></td>
                    <td className={`${tdClass} tabular-nums`}>{fmtNumber(g._count, l)}</td>
                    <td className={`${tdClass} tabular-nums`}>{fmtMoney(g._sum.amount ?? 0, l, true)}</td>
                    <td className={`${tdClass} tabular-nums font-medium`}>{fmtMoney(g._sum.fee ?? 0, l)}</td>
                    <td className={`${tdClass} tabular-nums`}>{fmtPercent((g._sum.fee ?? 0) / (g._sum.amount || 1), l, 2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <Card title={t("fees.singleTitle")}>
          <div className="space-y-5 p-5">
            <p className="text-sm text-muted-foreground">{t("fees.singleBody")}</p>
            <BarList showShare={false} rows={[
              ...singles.map((s) => ({
                key: s.provider, label: gatewayLabel[s.provider][l], color: GATEWAY_COLOR[s.provider],
                value: fmtMoney(s.cost, l), share: s.cost / maxCost,
              })),
              { key: "actual", label: t("fees.actual"), color: "var(--success)", value: fmtMoney(actualFees, l), share: actualFees / maxCost },
            ]} />
          </div>
        </Card>
      </div>
    </>
  );
}
