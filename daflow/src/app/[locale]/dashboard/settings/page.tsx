import { getTranslations, setRequestLocale } from "next-intl/server";
import { requireMerchant } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { db } from "@/lib/db";
import { fmtDate } from "@/lib/format";
import { inputClass } from "@/components/ui/form";
import { Badge, Card, PageHeader, tdClass, thClass } from "@/components/dashboard/ui";
import type { Locale } from "@/config/site";
import { changeRole, removeMember } from "./actions";
import { AddMemberForm, MerchantForm } from "./forms";

const ROLES = ["OWNER", "ADMIN", "DEVELOPER", "VIEWER"] as const;

export default async function SettingsPage({ params }: PageProps<"/[locale]/dashboard/settings">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const l = locale as Locale;
  const { merchant, role, user } = await requireMerchant();
  const t = await getTranslations("dash");
  const manageMembers = can(role, "members:manage");
  const [members, logs] = await Promise.all([
    db.membership.findMany({ where: { merchantId: merchant.id }, include: { user: { select: { email: true, name: true } } }, orderBy: { createdAt: "asc" } }),
    db.auditLog.findMany({ where: { merchantId: merchant.id }, orderBy: { createdAt: "desc" }, take: 30, include: { user: { select: { email: true } } } }),
  ]);

  return (
    <>
      <PageHeader title={t("settings.title")} subtitle={t("settings.subtitle")} />
      <div className="grid gap-6 xl:grid-cols-2">
        <Card title={t("settings.business")}>
          <MerchantForm merchant={merchant} disabled={!can(role, "settings:manage")} />
        </Card>

        <Card title={t("settings.members")}>
          {manageMembers && <div className="border-b p-5"><AddMemberForm /></div>}
          <ul className="divide-y">
            {members.map((m) => (
              <li key={m.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{m.user.name ?? m.user.email} {m.userId === user.id && <Badge tone="primary">{t("settings.you")}</Badge>}</p>
                  <p dir="ltr" className="text-start text-xs text-muted-foreground">{m.user.email}</p>
                </div>
                {manageMembers ? (
                  <>
                    <form action={changeRole} className="flex items-center gap-2">
                      <input type="hidden" name="id" value={m.id} />
                      <select name="role" defaultValue={m.role} aria-label={t("settings.role")} className={`${inputClass} w-auto py-1.5`}>
                        {ROLES.map((r) => <option key={r} value={r}>{t(`settings.roles.${r}`)}</option>)}
                      </select>
                      <button className="text-xs text-primary hover:underline">{t("common.save")}</button>
                    </form>
                    {m.userId !== user.id && (
                      <form action={removeMember}><input type="hidden" name="id" value={m.id} />
                        <button className="text-xs text-danger hover:underline">{t("settings.remove")}</button></form>
                    )}
                  </>
                ) : <Badge>{t(`settings.roles.${m.role}`)}</Badge>}
              </li>
            ))}
          </ul>
          <p className="border-t bg-muted/40 px-5 py-3 text-xs text-muted-foreground">{t("settings.roleHelp")}</p>
        </Card>
      </div>

      <Card className="mt-6" title={t("settings.audit")}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b">
              <th className={thClass}>{t("settings.time")}</th><th className={thClass}>{t("settings.action")}</th>
              <th className={thClass}>{t("settings.user")}</th><th className={thClass}>{t("settings.ip")}</th>
            </tr></thead>
            <tbody>
              {logs.map((a) => (
                <tr key={a.id} className="border-b last:border-0">
                  <td className={`${tdClass} text-muted-foreground`}>{fmtDate(a.createdAt, l)}</td>
                  <td className={tdClass}><code dir="ltr" className="font-mono text-xs">{a.action}</code>{a.target && <span className="ms-2 text-muted-foreground">· {a.target}</span>}</td>
                  <td className={`${tdClass} text-muted-foreground`} dir="ltr">{a.user?.email ?? "—"}</td>
                  <td className={`${tdClass} font-mono text-xs text-muted-foreground`} dir="ltr">{a.ip ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
