"use client";
import { useActionState } from "react";
import { useTranslations } from "next-intl";
import type { Merchant } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Alert, Field, inputClass } from "@/components/ui/form";
import { CopyButton } from "@/components/dashboard/copy-button";
import type { ActionResult } from "@/lib/dashboard/action-result";
import { addMember, updateMerchant } from "./actions";

export function MerchantForm({ merchant, disabled }: { merchant: Pick<Merchant, "name" | "legalName" | "commercialRegister" | "vatNumber" | "website">; disabled: boolean }) {
  const t = useTranslations("dash");
  const [state, action, pending] = useActionState<ActionResult, FormData>(updateMerchant, {});
  return (
    <form action={action} className="space-y-4 p-5">
      <fieldset disabled={disabled} className="grid gap-4 sm:grid-cols-2">
        <Field label={t("settings.name")}><input name="name" required defaultValue={merchant.name} className={inputClass} /></Field>
        <Field label={t("settings.legalName")} optional={t("common.optional")}><input name="legalName" defaultValue={merchant.legalName ?? ""} className={inputClass} /></Field>
        <Field label={t("settings.cr")} optional={t("common.optional")}><input name="commercialRegister" dir="ltr" inputMode="numeric" placeholder="10 digits" defaultValue={merchant.commercialRegister ?? ""} className={inputClass} /></Field>
        <Field label={t("settings.vat")} optional={t("common.optional")}><input name="vatNumber" dir="ltr" inputMode="numeric" placeholder="3XXXXXXXXXXXXX3" defaultValue={merchant.vatNumber ?? ""} className={inputClass} /></Field>
        <Field label={t("settings.website")} optional={t("common.optional")} className="sm:col-span-2"><input name="website" type="url" dir="ltr" defaultValue={merchant.website ?? ""} className={inputClass} /></Field>
      </fieldset>
      {state.ok && <Alert tone="success">{t("common.saved")}</Alert>}
      {state.error && <Alert>{state.error === "forbidden" ? t("common.forbidden") : t("settings.invalid")}</Alert>}
      {!disabled && <Button type="submit" disabled={pending}>{pending ? t("common.saving") : t("common.save")}</Button>}
    </form>
  );
}

export function AddMemberForm() {
  const t = useTranslations("dash");
  const [state, action, pending] = useActionState<ActionResult, FormData>(addMember, {});
  return (
    <div className="space-y-3">
      <form action={action} key={state.nonce} className="flex flex-wrap items-end gap-3">
        <Field label={t("settings.email")} className="min-w-56 flex-1"><input name="email" type="email" dir="ltr" required className={inputClass} /></Field>
        <Field label={t("settings.role")}>
          <select name="role" defaultValue="VIEWER" className={inputClass}>
            {(["ADMIN", "DEVELOPER", "VIEWER", "OWNER"] as const).map((r) => <option key={r} value={r}>{t(`settings.roles.${r}`)}</option>)}
          </select>
        </Field>
        <Button type="submit" disabled={pending}>{t("settings.invite")}</Button>
      </form>
      {state.ok && (
        <Alert tone="success">
          {t("settings.memberAdded")}
          {state.secret && (
            <span className="mt-2 flex flex-wrap items-center gap-2">
              {t("settings.tempPassword")} <code dir="ltr" className="rounded bg-card px-2 py-1 font-mono text-foreground">{state.secret}</code>
              <CopyButton value={state.secret} />
            </span>
          )}
        </Alert>
      )}
      {state.error && <Alert>{state.error === "memberExists" ? t("settings.memberExists") : state.error === "forbidden" ? t("common.forbidden") : t("settings.invalid")}</Alert>}
    </div>
  );
}
