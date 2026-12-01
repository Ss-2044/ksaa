"use client";
import { useActionState, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { GatewayProvider, PaymentMethod, RoutingStrategy } from "@prisma/client";
import { Button, buttonClass } from "@/components/ui/button";
import { Alert, Field, inputClass } from "@/components/ui/form";
import { Link } from "@/i18n/navigation";
import { GATEWAYS, gatewayLabel, METHODS, methodLabel } from "@/lib/gateways-meta";
import type { ActionResult } from "@/lib/dashboard/action-result";
import type { Locale } from "@/config/site";
import { cn } from "@/lib/utils";
import { saveRule } from "./actions";

export type RuleFormValues = {
  id?: string; name: string; strategy: RoutingStrategy; gateway: GatewayProvider | null; fallbacks: GatewayProvider[];
  methods: PaymentMethod[]; minAmount?: number; maxAmount?: number; enabled: boolean;
};

const STRATEGIES: RoutingStrategy[] = ["LOWEST_FEE", "HIGHEST_SUCCESS", "FIXED"];

export function RuleForm({ initial }: { initial?: RuleFormValues }) {
  const t = useTranslations("dash");
  const l = useLocale() as Locale;
  const [state, action, pending] = useActionState<ActionResult, FormData>(saveRule, {});
  const [strategy, setStrategy] = useState<RoutingStrategy>(initial?.strategy ?? "LOWEST_FEE");

  if (state.ok) {
    return (
      <div className="flex items-center justify-between gap-4 p-5">
        <Alert tone="success">{t("routing.saved")}</Alert>
        <Link href="/dashboard/routing" className={buttonClass({ variant: "outline", size: "sm" })}>{t("common.cancel")}</Link>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-6 p-5">
      {initial?.id && <input type="hidden" name="id" value={initial.id} />}
      <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
        <Field label={t("routing.name")}><input name="name" required defaultValue={initial?.name} className={inputClass} /></Field>
        <label className="flex items-end gap-2 pb-2.5 text-sm">
          <input type="checkbox" name="enabled" defaultChecked={initial?.enabled ?? true} className="size-4 accent-[var(--primary)]" />
          {t("common.enabled")}
        </label>
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-semibold">{t("routing.conditions")}</legend>
        <p className="mb-2 text-xs text-muted-foreground">{t("routing.methods")} ({t("routing.anyMethod")} = {t("common.none")})</p>
        <div className="flex flex-wrap gap-2">
          {METHODS.map((m) => (
            <label key={m} className="cursor-pointer rounded-xl border px-3 py-2 text-sm transition has-checked:border-primary has-checked:bg-primary/5 has-checked:text-primary">
              <input type="checkbox" name="methods" value={m} defaultChecked={initial?.methods.includes(m)} className="sr-only" />
              {methodLabel[m][l]}
            </label>
          ))}
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label={t("routing.minAmount")} optional={t("common.optional")}>
            <input name="minAmount" type="number" min="0" step="0.01" dir="ltr" defaultValue={initial?.minAmount != null ? initial.minAmount / 100 : ""} className={inputClass} />
          </Field>
          <Field label={t("routing.maxAmount")} optional={t("common.optional")}>
            <input name="maxAmount" type="number" min="0" step="0.01" dir="ltr" defaultValue={initial?.maxAmount != null ? initial.maxAmount / 100 : ""} className={inputClass} />
          </Field>
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-sm font-semibold">{t("routing.strategy")}</legend>
        <div className="grid gap-3 sm:grid-cols-3">
          {STRATEGIES.map((s) => (
            <label key={s} className={cn("cursor-pointer rounded-xl border p-3.5 transition", strategy === s && "border-primary bg-primary/5 ring-2 ring-primary/10")}>
              <input type="radio" name="strategy" value={s} checked={strategy === s} onChange={() => setStrategy(s)} className="sr-only" />
              <span className="text-sm font-medium">{t(`routing.strategies.${s}`)}</span>
              <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">{t(`routing.strategyHelp.${s}`)}</span>
            </label>
          ))}
        </div>
        {strategy === "FIXED" && (
          <Field label={t("routing.gateway")} className="mt-4 max-w-xs">
            <select name="gateway" defaultValue={initial?.gateway ?? ""} required className={inputClass}>
              <option value="" disabled>—</option>
              {GATEWAYS.map((g) => <option key={g} value={g}>{gatewayLabel[g][l]}</option>)}
            </select>
          </Field>
        )}
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-sm font-semibold">{t("routing.fallbacks")}</legend>
        <div className="grid gap-3 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Field key={i} label={t("routing.fallbackN", { n: i + 1 })}>
              <select name="fallbacks" defaultValue={initial?.fallbacks[i] ?? ""} className={inputClass}>
                <option value="">{t("common.none")}</option>
                {GATEWAYS.map((g) => <option key={g} value={g}>{gatewayLabel[g][l]}</option>)}
              </select>
            </Field>
          ))}
        </div>
      </fieldset>

      {state.error && <Alert>{state.error === "forbidden" ? t("common.forbidden") : t("routing.invalid")}</Alert>}
      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>{pending ? t("common.saving") : t("common.save")}</Button>
        <Link href="/dashboard/routing" className={buttonClass({ variant: "ghost" })}>{t("common.cancel")}</Link>
      </div>
    </form>
  );
}
