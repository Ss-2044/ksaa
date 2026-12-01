import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { LockKeyhole, TriangleAlert } from "lucide-react";
import { db } from "@/lib/db";
import { fmtMoney } from "@/lib/format";
import { gatewayLabel, methodLabel } from "@/lib/gateways-meta";
import { Button } from "@/components/ui/button";
import { GATEWAY_COLOR } from "@/components/dashboard/ui";
import type { Locale } from "@/config/site";
import { completeMockPayment } from "./actions";

export const metadata = { robots: { index: false } };

const copy = {
  ar: { title: "صفحة دفع تجريبية", sim: "محاكاة", note: "هذه صفحة محاكاة لبوابة الدفع. لا تُدخل أي بيانات بطاقة — في الإنتاج يُدخلها العميل في صفحة البوابة الحقيقية ولا تمر عبر دَفلو.", approve: "إتمام الدفع (نجاح)", decline: "رفض من البنك (فشل)", merchant: "التاجر", done: "هذه العملية مكتملة مسبقاً." },
  en: { title: "Test checkout page", sim: "Simulated", note: "This is a simulated gateway page. Do not enter card details — in production the customer enters them on the real gateway's page and they never pass through Daflow.", approve: "Complete payment (success)", decline: "Issuer declines (failure)", merchant: "Merchant", done: "This payment is already completed." },
};

export default async function MockCheckout({ params }: PageProps<"/[locale]/checkout/mock/[gid]">) {
  const { locale, gid } = await params;
  setRequestLocale(locale);
  const l = locale as Locale;
  const c = copy[l];
  const a = await db.paymentAttempt.findFirst({ where: { gatewayPaymentId: gid }, include: { payment: { include: { merchant: { select: { name: true } } } } } });
  if (!a || !gid.startsWith("mock_")) notFound();
  const p = a.payment;

  return (
    <main className="grid min-h-dvh place-items-center bg-muted/40 p-5">
      <div className="w-full max-w-md overflow-hidden rounded-3xl border bg-card shadow-xl">
        <div className="px-7 py-5 text-white" style={{ background: GATEWAY_COLOR[a.gateway] }}>
          <p className="text-sm opacity-90">{c.sim}</p>
          <p className="text-2xl font-semibold">{gatewayLabel[a.gateway][l]}</p>
        </div>
        <div className="space-y-5 p-7">
          <div>
            <p className="text-sm text-muted-foreground">{c.merchant}: {p.merchant.name}</p>
            <p className="mt-1 text-3xl font-bold tabular-nums">{fmtMoney(p.amount, l)}</p>
            <p className="text-sm text-muted-foreground">{methodLabel[p.method][l]} · {p.reference ?? p.id.slice(0, 10)}</p>
          </div>
          <p className="flex gap-2.5 rounded-xl bg-warning/10 p-3 text-xs leading-relaxed text-warning">
            <TriangleAlert className="size-4 shrink-0" />{c.note}
          </p>
          {a.status === "PENDING" ? (
            <form action={completeMockPayment} className="grid gap-2">
              <input type="hidden" name="gid" value={gid} />
              <Button name="outcome" value="approve" size="lg"><LockKeyhole className="size-4" />{c.approve}</Button>
              <Button name="outcome" value="decline" variant="outline">{c.decline}</Button>
            </form>
          ) : <p className="text-center text-sm text-muted-foreground">{c.done}</p>}
        </div>
      </div>
    </main>
  );
}
