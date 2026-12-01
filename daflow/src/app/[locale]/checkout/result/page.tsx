import { setRequestLocale } from "next-intl/server";
import { CircleCheck, CircleX } from "lucide-react";

/** Fallback landing page when a payment was created without callback_url. */
export default async function CheckoutResult({ params, searchParams }: PageProps<"/[locale]/checkout/result">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const status = (await searchParams).status;
  const ok = status === "succeeded";
  const ar = locale === "ar";
  return (
    <main className="grid min-h-dvh place-items-center p-6 text-center">
      <div>
        {ok ? <CircleCheck className="mx-auto size-14 text-success" /> : <CircleX className="mx-auto size-14 text-danger" />}
        <p className="mt-4 text-xl font-semibold">{ok ? (ar ? "تم الدفع بنجاح" : "Payment successful") : (ar ? "لم تكتمل عملية الدفع" : "Payment not completed")}</p>
      </div>
    </main>
  );
}
