"use client";
import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, Field, inputClass } from "@/components/ui/form";
import { CopyButton } from "@/components/dashboard/copy-button";
import { WEBHOOK_EVENTS } from "@/lib/webhooks/events";
import type { ActionResult } from "@/lib/dashboard/action-result";
import { createApiKey, createWebhook } from "./actions";

/** Shows a freshly created secret exactly once. */
function SecretOnce({ title, secret }: { title: string; secret: string }) {
  const t = useTranslations("dash.common");
  return (
    <div className="rounded-xl border border-success/30 bg-success/5 p-4">
      <p className="flex items-center gap-2 text-sm font-medium"><KeyRound className="size-4 text-success" />{title}</p>
      <div className="mt-3 flex items-center gap-2">
        <code dir="ltr" className="min-w-0 flex-1 truncate rounded-lg bg-card px-3 py-2 font-mono text-xs">{secret}</code>
        <CopyButton value={secret} />
      </div>
      <p className="mt-2 text-xs text-warning">{t("showOnce")}</p>
    </div>
  );
}

export function NewKeyForm() {
  const t = useTranslations("dash");
  const [state, action, pending] = useActionState<ActionResult, FormData>(createApiKey, {});
  return (
    <div className="space-y-4">
      {state.secret && <SecretOnce title={t("developers.keyCreated")} secret={state.secret} />}
      <form action={action} key={state.nonce} className="flex flex-wrap items-end gap-3">
        <Field label={t("developers.keyName")} className="min-w-48 flex-1"><input name="name" required className={inputClass} placeholder="Salla, Zid, …" /></Field>
        <Field label={t("developers.mode")}>
          <select name="mode" className={inputClass} defaultValue="TEST">
            <option value="TEST">{t("developers.TEST")}</option>
            <option value="LIVE">{t("developers.LIVE")}</option>
          </select>
        </Field>
        <Button type="submit" disabled={pending}>{t("developers.newKey")}</Button>
      </form>
      {state.error && <Alert>{state.error === "forbidden" ? t("common.forbidden") : t("settings.invalid")}</Alert>}
    </div>
  );
}

export function NewWebhookForm() {
  const t = useTranslations("dash");
  const [state, action, pending] = useActionState<ActionResult, FormData>(createWebhook, {});
  return (
    <div className="space-y-4">
      {state.secret && <SecretOnce title={t("developers.secretCreated")} secret={state.secret} />}
      <form action={action} key={state.nonce} className="space-y-3">
        <Field label={t("developers.url")}><input name="url" type="url" dir="ltr" required placeholder="https://shop.example.sa/webhooks/daflow" className={inputClass} /></Field>
        <fieldset>
          <legend className="mb-2 text-sm font-medium">{t("developers.events")}</legend>
          <div className="flex flex-wrap gap-2">
            {WEBHOOK_EVENTS.map((e) => (
              <label key={e} className="cursor-pointer rounded-lg border px-2.5 py-1.5 font-mono text-xs transition has-checked:border-primary has-checked:bg-primary/5 has-checked:text-primary">
                <input type="checkbox" name="events" value={e} defaultChecked={e !== "payment.failover"} className="sr-only" />{e}
              </label>
            ))}
          </div>
        </fieldset>
        <Button type="submit" disabled={pending}>{t("developers.addEndpoint")}</Button>
      </form>
      {state.error && <Alert>{state.error === "forbidden" ? t("common.forbidden") : t("developers.invalidUrl")}</Alert>}
    </div>
  );
}
