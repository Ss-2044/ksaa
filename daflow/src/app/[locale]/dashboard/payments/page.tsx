import { getTranslations, setRequestLocale } from "next-intl/server";
import { Download, Search, SearchX } from "lucide-react";
import { requireMerchant } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { db } from "@/lib/db";
import { filtersToQuery, PAGE_SIZE, parsePaymentFilters, paymentWhere, STATUSES } from "@/lib/dashboard/payment-filters";
import { fmtDate, fmtMoney, fmtNumber } from "@/lib/format";
import { GATEWAYS, gatewayLabel, METHODS, methodLabel } from "@/lib/gateways-meta";
import { Link } from "@/i18n/navigation";
import { buttonClass } from "@/components/ui/button";
import { inputClass } from "@/components/ui/form";
import { Badge, Card, EmptyState, PageHeader, StatusBadge, tdClass, thClass } from "@/components/dashboard/ui";
import type { Locale } from "@/config/site";

export default async function PaymentsPage({ params, searchParams }: PageProps<"/[locale]/dashboard/payments">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const l = locale as Locale;
  const { merchant, role } = await requireMerchant();
  const t = await getTranslations("dash");
  const f = parsePaymentFilters(await searchParams);
  const where = paymentWhere(merchant.id, f);

  const [total, rows] = await Promise.all([
    db.payment.count({ where }),
    db.payment.findMany({
      where, orderBy: { createdAt: "desc" }, skip: (f.page - 1) * PAGE_SIZE, take: PAGE_SIZE,
      include: { _count: { select: { attempts: true } } },
    }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const exportQs = new URLSearchParams(filtersToQuery({ ...f, page: 1 })).toString();
  const select = `${inputClass} py-2`;

  return (
    <>
      <PageHeader
        title={t("payments.title")}
        subtitle={t("payments.subtitle")}
        actions={can(role, "payments:export") && (
          <a href={`/api/dashboard/payments/export${exportQs ? `?${exportQs}` : ""}`} className={buttonClass({ variant: "outline" })}>
            <Download className="size-4" /> {t("payments.exportCsv")}
          </a>
        )}
      />

      {/* Filters — a plain GET form: shareable URLs, works without JS */}
      <form className="mb-6 grid gap-3 rounded-2xl border bg-card p-4 sm:grid-cols-2 lg:grid-cols-[1.6fr_repeat(5,1fr)_auto]">
        <label className="relative">
          <span className="sr-only">{t("payments.search")}</span>
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input name="q" defaultValue={f.q} placeholder={t("payments.search")} className={`${select} ps-9`} />
        </label>
        <label><span className="sr-only">{t("payments.from")}</span>
          <input type="date" name="from" defaultValue={f.from} aria-label={t("payments.from")} className={select} />
        </label>
        <label><span className="sr-only">{t("payments.to")}</span>
          <input type="date" name="to" defaultValue={f.to} aria-label={t("payments.to")} className={select} />
        </label>
        <select name="gateway" defaultValue={f.gateway ?? ""} aria-label={t("payments.gateway")} className={select}>
          <option value="">{t("payments.gateway")}: {t("common.all")}</option>
          {GATEWAYS.map((g) => <option key={g} value={g}>{gatewayLabel[g][l]}</option>)}
        </select>
        <select name="status" defaultValue={f.status ?? ""} aria-label={t("payments.status")} className={select}>
          <option value="">{t("payments.status")}: {t("common.all")}</option>
          {STATUSES.map((s) => <option key={s} value={s}>{t(`status.${s}`)}</option>)}
        </select>
        <select name="method" defaultValue={f.method ?? ""} aria-label={t("payments.method")} className={select}>
          <option value="">{t("payments.method")}: {t("common.all")}</option>
          {METHODS.map((m) => <option key={m} value={m}>{methodLabel[m][l]}</option>)}
        </select>
        <div className="flex gap-2">
          <button type="submit" className={buttonClass({ size: "sm", className: "h-10" })}>{t("common.apply")}</button>
          <Link href="/dashboard/payments" className={buttonClass({ size: "sm", variant: "ghost", className: "h-10" })}>{t("common.reset")}</Link>
        </div>
      </form>

      <Card title={t("payments.count", { count: fmtNumber(total, l) })}>
        {rows.length === 0 ? (
          <EmptyState icon={<SearchX className="size-5" />} title={t("common.noData")} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b">
                <th className={thClass}>{t("payments.date")}</th>
                <th className={thClass}>{t("payments.reference")}</th>
                <th className={thClass}>{t("payments.amount")}</th>
                <th className={thClass}>{t("payments.method")}</th>
                <th className={thClass}>{t("payments.gateway")}</th>
                <th className={thClass}>{t("payments.status")}</th>
                <th className={thClass}>{t("payments.fee")}</th>
                <th className={thClass}>{t("payments.attempts")}</th>
              </tr></thead>
              <tbody>
                {rows.map((p) => (
                  <tr key={p.id} className="border-b last:border-0 hover:bg-muted/40">
                    <td className={`${tdClass} text-muted-foreground`}>{fmtDate(p.createdAt, l)}</td>
                    <td className={tdClass}>
                      <Link href={`/dashboard/payments/${p.id}`} className="font-mono text-xs text-primary hover:underline">{p.reference ?? p.id.slice(0, 10)}</Link>
                    </td>
                    <td className={`${tdClass} font-medium tabular-nums`}>{fmtMoney(p.amount, l)}</td>
                    <td className={tdClass}>{methodLabel[p.method][l]}</td>
                    <td className={tdClass}>{p.gateway ? gatewayLabel[p.gateway][l] : "—"}</td>
                    <td className={tdClass}><StatusBadge status={p.status} label={t(`status.${p.status}`)} /></td>
                    <td className={`${tdClass} tabular-nums text-muted-foreground`}>{p.fee ? fmtMoney(p.fee, l) : "—"}</td>
                    <td className={tdClass}>
                      {p._count.attempts > 1 ? <Badge tone="warning">{p._count.attempts} · {t("payments.failover")}</Badge> : <span className="text-muted-foreground">{p._count.attempts}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <footer className="flex items-center justify-between border-t px-5 py-3 text-sm">
          <span className="text-muted-foreground">{t("common.page", { page: fmtNumber(f.page, l), pages: fmtNumber(pages, l) })}</span>
          <div className="flex gap-2">
            {f.page > 1 && <Link href={{ pathname: "/dashboard/payments", query: filtersToQuery(f, { page: f.page - 1 }) }} className={buttonClass({ size: "sm", variant: "outline" })}>{t("common.prev")}</Link>}
            {f.page < pages && <Link href={{ pathname: "/dashboard/payments", query: filtersToQuery(f, { page: f.page + 1 }) }} className={buttonClass({ size: "sm", variant: "outline" })}>{t("common.next")}</Link>}
          </div>
        </footer>
      </Card>
    </>
  );
}
