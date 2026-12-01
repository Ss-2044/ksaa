"use client";
import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { submitLead, type ContactState } from "./actions";

const input = "mt-1.5 w-full rounded-xl border bg-background px-3.5 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10 aria-[invalid=true]:border-danger";

export function ContactForm({ defaultType = "demo" }: { defaultType?: string }) {
  const t = useTranslations("contact");
  const [state, action, pending] = useActionState<ContactState, FormData>(submitLead, { status: "idle" });

  if (state.status === "success") {
    return (
      <div role="status" className="flex flex-col items-center gap-4 rounded-3xl border bg-card p-12 text-center">
        <CircleCheck className="size-12 text-success" />
        <p className="text-lg font-medium">{t("form.success")}</p>
      </div>
    );
  }

  const err = (k: "name" | "email" | "phone") => (state.fieldErrors?.[k] ? t(`errors.${k}`) : undefined);
  const volumes = ["lt100k", "100k-500k", "500k-2m", "gt2m"] as const;
  const v = state.values ?? {};
  const type = v.type ?? defaultType;

  return (
    <form key={JSON.stringify(v)} action={action} className="space-y-5 rounded-3xl border bg-card p-6 sm:p-8" noValidate>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <fieldset>
        <legend className="text-sm font-medium">{t("form.type")}</legend>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {(["demo", "sales", "support"] as const).map((opt) => (
            <label key={opt} className="cursor-pointer rounded-xl border px-3 py-2.5 text-center text-sm transition has-checked:border-primary has-checked:bg-primary/5 has-checked:text-primary">
              <input type="radio" name="type" value={opt} defaultChecked={opt === type} className="sr-only" />
              {t(`form.type${opt[0].toUpperCase()}${opt.slice(1)}` as "form.typeDemo")}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t("form.name")} error={err("name")}>
          <input name="name" defaultValue={v.name} required autoComplete="name" className={input} aria-invalid={!!err("name")} />
        </Field>
        <Field label={t("form.email")} error={err("email")}>
          <input name="email" defaultValue={v.email} type="email" required dir="ltr" autoComplete="email" className={input} aria-invalid={!!err("email")} />
        </Field>
        <Field label={t("form.phone")} optional={t("form.optional")} error={err("phone")}>
          <input name="phone" defaultValue={v.phone} type="tel" dir="ltr" placeholder={t("form.phonePlaceholder")} autoComplete="tel" className={input} aria-invalid={!!err("phone")} />
        </Field>
        <Field label={t("form.company")} optional={t("form.optional")}>
          <input name="company" defaultValue={v.company} autoComplete="organization" className={input} />
        </Field>
      </div>
      <Field label={t("form.volume")} optional={t("form.optional")}>
        <select name="monthlyVolume" defaultValue={v.monthlyVolume ?? ""} className={input}>
          <option value="">{t("form.select")}</option>
          {volumes.map((o) => <option key={o} value={o}>{t(`form.volumeOptions.${o}`)}</option>)}
        </select>
      </Field>
      <Field label={t("form.message")} optional={t("form.optional")}>
        <textarea name="message" rows={4} defaultValue={v.message} className={input} />
      </Field>
      {(state.status === "error" || state.status === "rate_limited") && (
        <p role="alert" className="rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger">
          {state.status === "rate_limited" ? t("form.rateLimited") : t("form.error")}
        </p>
      )}
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? t("form.sending") : t("form.submit")}
      </Button>
    </form>
  );
}

function Field({ label, optional, error, children }: { label: string; optional?: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm font-medium">
      {label} {optional && <span className="font-normal text-muted-foreground">({optional})</span>}
      {children}
      {error && <span className="mt-1 block text-xs font-normal text-danger">{error}</span>}
    </label>
  );
}
