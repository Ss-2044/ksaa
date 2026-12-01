import { getTranslations, setRequestLocale } from "next-intl/server";
import { Lock } from "lucide-react";
import { daysAgo } from "@/lib/dashboard/range";
import { requireMerchant } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { db } from "@/lib/db";
import { gatewayStats } from "@/lib/dashboard/analytics";
import { fmtDate, fmtMoney, fmtPercent } from "@/lib/format";
import { GATEWAYS, gatewayLabel } from "@/lib/gateways-meta";
import { Alert } from "@/components/ui/form";
import { Badge, GATEWAY_COLOR, PageHeader } from "@/components/dashboard/ui";
import type { Locale } from "@/config/site";
import { ConnectForm } from "./connect-form";
import { disconnectGateway } from "./actions";

export default async function GatewaysPage({ params }: PageProps<"/[locale]/dashboard/gateways">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const l = locale as Locale;
  const { merchant, role } = await requireMerchant();
  const t = await getTranslations("dash");
  const manage = can(role, "gateways:manage");
  const [conns, stats] = await Promise.all([
    db.gatewayConnection.findMany({ where: { merchantId: merchant.id }, select: { provider: true, status: true, sandbox: true, credentialHint: true, lastCheckedAt: true, lastError: true } }),
    gatewayStats(merchant.id, daysAgo(30)),
  ]);
  const totalVol = Object.values(stats).reduce((a, s) => a + (s?.volume ?? 0), 0) || 1;

  return (
    <>
      <PageHeader title={t("gateways.title")} subtitle={t("gateways.subtitle")} />
      <div className="mb-6 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5"><Lock className="size-3.5 text-success" />{t("gateways.encrypted")}</span>
        <span>· {t("gateways.mockNote")}</span>
      </div>
      {!manage && <div className="mb-6"><Alert tone="info">{t("common.readOnly")}</Alert></div>}
      <div className="grid gap-6 md:grid-cols-2">
        {GATEWAYS.map((g) => {
          const c = conns.find((x) => x.provider === g);
          const status = c?.status ?? "DISCONNECTED";
          const s = stats[g];
          return (
            <section key={g} className="flex flex-col rounded-2xl border bg-card p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-xl text-sm font-bold text-white" style={{ background: GATEWAY_COLOR[g] }}>
                    {gatewayLabel[g].en.slice(0, 2)}
                  </span>
                  <div>
                    <h2 className="font-semibold">{gatewayLabel[g][l]}</h2>
                    <p className="text-xs text-muted-foreground">
                      {c?.credentialHint ? t("gateways.keyHint", { hint: `…${c.credentialHint}` }) : gatewayLabel[g].en}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <Badge tone={status === "CONNECTED" ? "success" : status === "ERROR" ? "danger" : "muted"}>{t(`gateways.${status}`)}</Badge>
                  {status === "CONNECTED" && c?.sandbox && <Badge tone="warning">Sandbox</Badge>}
                </div>
              </div>

              {s && (
                <dl className="mt-5 grid grid-cols-3 gap-3 rounded-xl bg-muted/50 p-3 text-center text-xs">
                  <div><dt className="text-muted-foreground">{t("gateways.volume30")}</dt><dd className="mt-1 font-semibold tabular-nums">{fmtMoney(s.volume, l, true)}</dd></div>
                  <div><dt className="text-muted-foreground">{t("gateways.success30")}</dt><dd className="mt-1 font-semibold tabular-nums">{fmtPercent(s.successRate, l)}</dd></div>
                  <div><dt className="text-muted-foreground">{t("gateways.share30")}</dt><dd className="mt-1 font-semibold tabular-nums">{fmtPercent(s.volume / totalVol, l)}</dd></div>
                </dl>
              )}
              {c?.lastCheckedAt && <p className="mt-3 text-xs text-muted-foreground">{t("gateways.lastChecked", { date: fmtDate(c.lastCheckedAt, l) })}</p>}

              {manage && (
                <div className="mt-auto flex flex-wrap items-start justify-between gap-3 pt-5">
                  <ConnectForm provider={g} connected={status === "CONNECTED"} sandbox={c?.sandbox ?? true} />
                  {status === "CONNECTED" && (
                    <form action={disconnectGateway}>
                      <input type="hidden" name="provider" value={g} />
                      <button type="submit" className="text-sm text-danger hover:underline">{t("gateways.disconnect")}</button>
                    </form>
                  )}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}
