import { getTranslations, setRequestLocale } from "next-intl/server";
import { BookOpen, Trash2 } from "lucide-react";
import { requireMerchant } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { db } from "@/lib/db";
import { fmtDate } from "@/lib/format";
import { Link } from "@/i18n/navigation";
import { buttonClass } from "@/components/ui/button";
import { Alert } from "@/components/ui/form";
import { Badge, Card, EmptyState, PageHeader, tdClass, thClass } from "@/components/dashboard/ui";
import type { Locale } from "@/config/site";
import { deleteWebhook, revokeApiKey } from "./actions";
import { NewKeyForm, NewWebhookForm } from "./forms";

export default async function DevelopersPage({ params }: PageProps<"/[locale]/dashboard/developers">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const l = locale as Locale;
  const { merchant, role } = await requireMerchant();
  const t = await getTranslations("dash");
  const manage = can(role, "developers:manage");
  const [keys, endpoints, deliveries] = await Promise.all([
    db.apiKey.findMany({ where: { merchantId: merchant.id }, orderBy: { createdAt: "desc" }, select: { id: true, name: true, mode: true, prefix: true, createdAt: true, lastUsedAt: true, revokedAt: true } }),
    db.webhookEndpoint.findMany({ where: { merchantId: merchant.id }, orderBy: { createdAt: "desc" }, select: { id: true, url: true, events: true, enabled: true, createdAt: true } }),
    db.webhookDelivery.findMany({ where: { endpoint: { merchantId: merchant.id } }, orderBy: { createdAt: "desc" }, take: 10, include: { endpoint: { select: { url: true } } } }),
  ]);

  return (
    <>
      <PageHeader
        title={t("developers.title")} subtitle={t("developers.subtitle")}
        actions={<Link href="/developers" className={buttonClass({ variant: "outline" })}><BookOpen className="size-4" />{t("developers.docs")}</Link>}
      />
      {!manage && <div className="mb-6"><Alert tone="info">{t("common.readOnly")}</Alert></div>}

      <Card title={t("developers.apiKeys")}>
        {manage && <div className="border-b p-5"><NewKeyForm /></div>}
        {keys.length === 0 ? <EmptyState title={t("developers.noKeys")} /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b">
                <th className={thClass}>{t("developers.keyName")}</th><th className={thClass}>{t("developers.prefix")}</th>
                <th className={thClass}>{t("developers.mode")}</th><th className={thClass}>{t("developers.created")}</th>
                <th className={thClass}>{t("developers.lastUsed")}</th><th className={thClass} />
              </tr></thead>
              <tbody>
                {keys.map((k) => (
                  <tr key={k.id} className="border-b last:border-0">
                    <td className={`${tdClass} font-medium`}>{k.name}</td>
                    <td className={tdClass}><code dir="ltr" className="font-mono text-xs">{k.prefix}…</code></td>
                    <td className={tdClass}><Badge tone={k.mode === "LIVE" ? "primary" : "warning"}>{t(`developers.${k.mode}`)}</Badge></td>
                    <td className={`${tdClass} text-muted-foreground`}>{fmtDate(k.createdAt, l, false)}</td>
                    <td className={`${tdClass} text-muted-foreground`}>{k.lastUsedAt ? fmtDate(k.lastUsedAt, l) : t("developers.never")}</td>
                    <td className={`${tdClass} text-end`}>
                      {k.revokedAt ? <Badge tone="danger">{t("developers.revoked")}</Badge> : manage ? (
                        <form action={revokeApiKey}><input type="hidden" name="id" value={k.id} />
                          <button className="text-sm text-danger hover:underline">{t("developers.revoke")}</button></form>
                      ) : <Badge tone="success">{t("developers.active")}</Badge>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title={t("developers.webhooks")}>
          {manage && <div className="border-b p-5"><NewWebhookForm /></div>}
          {endpoints.length === 0 ? <EmptyState title={t("developers.noEndpoints")} /> : (
            <ul className="divide-y">
              {endpoints.map((e) => (
                <li key={e.id} className="flex items-start gap-3 p-5">
                  <div className="min-w-0 flex-1">
                    <p dir="ltr" className="truncate text-start font-mono text-sm">{e.url}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5" dir="ltr">{e.events.map((ev) => <Badge key={ev}>{ev}</Badge>)}</div>
                  </div>
                  {manage && (
                    <form action={deleteWebhook}><input type="hidden" name="id" value={e.id} />
                      <button className="rounded-lg p-2 text-muted-foreground hover:text-danger" aria-label={t("common.delete")}><Trash2 className="size-4" /></button></form>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title={t("developers.deliveries")}>
          {deliveries.length === 0 ? <EmptyState title={t("developers.noDeliveries")} /> : (
            <ul className="divide-y text-sm">
              {deliveries.map((d) => (
                <li key={d.id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <span className="font-mono text-xs" dir="ltr">{d.event}</span>
                  <span className="text-xs text-muted-foreground">{fmtDate(d.createdAt, l)}</span>
                  <Badge tone={d.success ? "success" : "danger"}>{d.statusCode ?? "—"}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
