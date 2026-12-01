import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowDown, ArrowUp, Info, Pencil, Plus, Trash2 } from "lucide-react";
import { requireMerchant } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { db } from "@/lib/db";
import { parseConditions } from "@/lib/routing/conditions";
import { fmtMoney } from "@/lib/format";
import { gatewayLabel, methodLabel } from "@/lib/gateways-meta";
import { Link } from "@/i18n/navigation";
import { buttonClass } from "@/components/ui/button";
import { Alert } from "@/components/ui/form";
import { Badge, Card, EmptyState, PageHeader } from "@/components/dashboard/ui";
import type { Locale } from "@/config/site";
import { cn } from "@/lib/utils";
import { deleteRule, moveRule, toggleRule } from "./actions";
import { RuleForm } from "./rule-form";

const iconBtn = "inline-flex size-8 items-center justify-center rounded-lg border bg-card text-muted-foreground hover:text-foreground disabled:opacity-30";

export default async function RoutingPage({ params, searchParams }: PageProps<"/[locale]/dashboard/routing">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const l = locale as Locale;
  const { merchant, role } = await requireMerchant();
  const t = await getTranslations("dash");
  const manage = can(role, "routing:manage");
  const sp = await searchParams;
  const rules = await db.routingRule.findMany({ where: { merchantId: merchant.id }, orderBy: [{ priority: "asc" }, { createdAt: "asc" }] });
  const editing = typeof sp.edit === "string" ? rules.find((r) => r.id === sp.edit) : undefined;
  const creating = sp.new === "1";

  return (
    <>
      <PageHeader
        title={t("routing.title")}
        subtitle={t("routing.subtitle")}
        actions={manage && !creating && !editing && (
          <Link href={{ pathname: "/dashboard/routing", query: { new: "1" } }} className={buttonClass()}><Plus className="size-4" />{t("routing.newRule")}</Link>
        )}
      />
      {!manage && <div className="mb-6"><Alert tone="info">{t("common.readOnly")}</Alert></div>}

      {manage && (creating || editing) && (
        <Card className="mb-6" title={editing ? t("routing.editRule") : t("routing.newRule")}>
          <RuleForm
            key={editing?.id ?? "new"}
            initial={editing && (() => {
              const c = parseConditions(editing.conditions);
              return { id: editing.id, name: editing.name, strategy: editing.strategy, gateway: editing.gateway, fallbacks: editing.fallbacks,
                methods: c.methods ?? [], minAmount: c.minAmount, maxAmount: c.maxAmount, enabled: editing.enabled };
            })()}
          />
        </Card>
      )}

      <Card>
        {rules.length === 0 ? (
          <EmptyState title={t("routing.empty")} />
        ) : (
          <ol className="divide-y">
            {rules.map((r, i) => {
              const c = parseConditions(r.conditions);
              const range = c.minAmount != null || c.maxAmount != null
                ? `${c.minAmount != null ? `≥ ${fmtMoney(c.minAmount, l, false, true)}` : ""} ${c.maxAmount != null ? `≤ ${fmtMoney(c.maxAmount, l, false, true)}` : ""}`.trim()
                : null;
              return (
                <li key={r.id} className={cn("flex flex-col gap-4 p-5 sm:flex-row sm:items-center", !r.enabled && "opacity-55")}>
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-muted text-sm font-semibold tabular-nums">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-2 font-medium">
                      {r.name}
                      {!r.enabled && <Badge>{t("common.disabled")}</Badge>}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
                      {!c.methods?.length && !range && <Badge>{t("routing.matchesAll")}</Badge>}
                      {c.methods?.map((m) => <Badge key={m}>{methodLabel[m][l]}</Badge>)}
                      {range && <Badge>{t("routing.amountRange", { range })}</Badge>}
                      <span className="px-1 text-muted-foreground">→</span>
                      <Badge tone="primary">{t(`routing.strategies.${r.strategy}`)}{r.gateway ? `: ${gatewayLabel[r.gateway][l]}` : ""}</Badge>
                      {r.fallbacks.length > 0 && (
                        <Badge tone="warning">↺ {r.fallbacks.map((g) => gatewayLabel[g][l]).join(" ← ")}</Badge>
                      )}
                    </div>
                  </div>
                  {manage && (
                    <div className="flex items-center gap-1.5">
                      <form action={moveRule}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="dir" value="up" />
                        <button className={iconBtn} disabled={i === 0} title={t("routing.moveUp")} aria-label={t("routing.moveUp")}><ArrowUp className="size-4" /></button></form>
                      <form action={moveRule}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="dir" value="down" />
                        <button className={iconBtn} disabled={i === rules.length - 1} title={t("routing.moveDown")} aria-label={t("routing.moveDown")}><ArrowDown className="size-4" /></button></form>
                      <form action={toggleRule}><input type="hidden" name="id" value={r.id} />
                        <button className={cn(buttonClass({ size: "sm", variant: "outline" }), "h-8")}>{r.enabled ? t("common.disable") : t("common.enable")}</button></form>
                      <Link href={{ pathname: "/dashboard/routing", query: { edit: r.id } }} className={iconBtn} title={t("common.edit")} aria-label={t("common.edit")}><Pencil className="size-4" /></Link>
                      <form action={deleteRule}><input type="hidden" name="id" value={r.id} />
                        <button className={cn(iconBtn, "hover:text-danger")} title={t("common.delete")} aria-label={t("common.delete")}><Trash2 className="size-4" /></button></form>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        )}
        <p className="flex gap-2 border-t bg-muted/40 px-5 py-4 text-sm text-muted-foreground">
          <Info className="size-4 shrink-0 translate-y-0.5" />{t("routing.defaultRule")}
        </p>
      </Card>
    </>
  );
}
