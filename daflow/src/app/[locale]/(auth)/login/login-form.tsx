"use client";
import { useActionState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Alert, Field, inputClass } from "@/components/ui/form";
import { loginAction, type AuthState } from "../actions";

export function LoginForm({ next }: { next?: string }) {
  const t = useTranslations("auth");
  const locale = useLocale();
  const [state, action, pending] = useActionState<AuthState, FormData>(loginAction, {});
  return (
    <form action={action} className="space-y-5" key={state.email}>
      <input type="hidden" name="locale" value={locale} />
      {next && <input type="hidden" name="next" value={next} />}
      <Field label={t("email")}>
        <input name="email" type="email" dir="ltr" autoComplete="email" required defaultValue={state.email} className={inputClass} />
      </Field>
      <Field label={t("password")}>
        <input name="password" type="password" dir="ltr" autoComplete="current-password" required className={inputClass} />
      </Field>
      {state.error && <Alert>{t(`errors.${state.error}`)}</Alert>}
      <Button type="submit" size="lg" className="w-full" disabled={pending}>{pending ? t("loggingIn") : t("login")}</Button>
    </form>
  );
}
