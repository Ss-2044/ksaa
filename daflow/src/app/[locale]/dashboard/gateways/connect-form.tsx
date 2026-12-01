"use client";
import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Alert, Field, inputClass } from "@/components/ui/form";
import type { ActionResult } from "@/lib/dashboard/action-result";
import { connectGateway } from "./actions";

export function ConnectForm({ provider, connected, sandbox }: { provider: string; connected: boolean; sandbox: boolean }) {
  const t = useTranslations("dash");
  // Form is open if it was opened after the last successful save
  const [openedAt, setOpenedAt] = useState(0);
  const [state, action, pending] = useActionState<ActionResult, FormData>(connectGateway, {});
  const open = openedAt > 0 && openedAt > (state.ok ? state.nonce ?? 0 : 0);

  if (!open) {
    return (
      <div className="space-y-3">
        {state.ok && <Alert tone="success">{t("gateways.connected")}</Alert>}
        <Button type="button" variant={connected ? "outline" : "primary"} size="sm" onClick={() => setOpenedAt(Date.now())}>
          {connected ? t("gateways.update") : t("gateways.connect")}
        </Button>
      </div>
    );
  }
  return (
    <form action={action} className="space-y-3" autoComplete="off">
      <input type="hidden" name="provider" value={provider} />
      <Field label={t("gateways.publishableKey")}>
        <input name="publishableKey" dir="ltr" required className={`${inputClass} font-mono`} placeholder="pk_test_…" />
      </Field>
      <Field label={t("gateways.secretKey")}>
        <input name="secretKey" type="password" dir="ltr" required className={`${inputClass} font-mono`} placeholder="sk_test_…" />
      </Field>
      <Field label={t("gateways.webhookSecret")} optional={t("common.optional")}>
        <input name="webhookSecret" type="password" dir="ltr" className={`${inputClass} font-mono`} />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="sandbox" defaultChecked={sandbox} className="size-4 accent-[var(--primary)]" />
        {t("gateways.sandbox")}
      </label>
      {state.error && (
        <Alert>
          {state.error === "forbidden" ? t("common.forbidden") : state.error === "verify" ? `${t("gateways.verifyFailed")}: ${state.message}` : t("gateways.invalid")}
        </Alert>
      )}
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={pending}>{pending ? t("common.saving") : t("common.save")}</Button>
        <Button type="button" size="sm" variant="ghost" onClick={() => setOpenedAt(0)}>{t("common.cancel")}</Button>
      </div>
    </form>
  );
}
