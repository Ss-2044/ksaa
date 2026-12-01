"use client";
import { useActionState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Alert, Field, inputClass } from "@/components/ui/form";
import { signupAction, type AuthState } from "../actions";

export function SignupForm() {
  const t = useTranslations("auth");
  const locale = useLocale();
  const [state, action, pending] = useActionState<AuthState, FormData>(signupAction, {});
  return (
    <form action={action} className="space-y-4" key={JSON.stringify(state)}>
      <input type="hidden" name="locale" value={locale} />
      <Field label={t("name")}>
        <input name="name" autoComplete="name" required defaultValue={state.name} className={inputClass} />
      </Field>
      <Field label={t("company")}>
        <input name="company" autoComplete="organization" required defaultValue={state.company} className={inputClass} />
      </Field>
      <Field label={t("email")} error={state.error === "emailTaken" ? t("errors.emailTaken") : undefined}>
        <input name="email" type="email" dir="ltr" autoComplete="email" required defaultValue={state.email} className={inputClass} aria-invalid={state.error === "emailTaken"} />
      </Field>
      <Field label={t("password")} hint={t("passwordHint")} error={state.error === "weakPassword" ? t("errors.weakPassword") : undefined}>
        <input name="password" type="password" dir="ltr" autoComplete="new-password" minLength={8} required className={inputClass} aria-invalid={state.error === "weakPassword"} />
      </Field>
      <label className="flex items-start gap-2.5 text-sm text-muted-foreground">
        <input type="checkbox" name="terms" defaultChecked={state.terms} className="mt-0.5 size-4 accent-[var(--primary)]" />
        <span>
          {t.rich("acceptTerms", {
            terms: () => <Link href="/terms" className="text-primary hover:underline">{t("terms")}</Link>,
            privacy: () => <Link href="/privacy" className="text-primary hover:underline">{t("privacy")}</Link>,
          })}
        </span>
      </label>
      {state.error && !["emailTaken", "weakPassword"].includes(state.error) && <Alert>{t(`errors.${state.error}`)}</Alert>}
      <Button type="submit" size="lg" className="w-full" disabled={pending}>{pending ? t("signingUp") : t("signup")}</Button>
    </form>
  );
}
