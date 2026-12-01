import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { can } from "@/lib/auth/permissions";
import { parsePaymentFilters, paymentWhere } from "@/lib/dashboard/payment-filters";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { csvCell } from "@/lib/csv";

const MAX_ROWS = 50_000;

const sar = (h: number) => (h / 100).toFixed(2);

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const m = await db.membership.findFirst({ where: { userId: session.user.id }, orderBy: { createdAt: "asc" } });
  if (!m || !can(m.role, "payments:export")) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  if (!(await rateLimit(`export:${session.user.id}`, 10, 60_000)).ok) return NextResponse.json({ error: "rate_limited" }, { status: 429 });

  const f = parsePaymentFilters(Object.fromEntries(req.nextUrl.searchParams));
  const rows = await db.payment.findMany({
    where: paymentWhere(m.merchantId, f), orderBy: { createdAt: "desc" }, take: MAX_ROWS,
    include: { _count: { select: { attempts: true } } },
  });

  const header = ["id", "reference", "created_at", "amount_sar", "currency", "method", "gateway", "status", "fee_sar", "refunded_sar", "net_sar", "attempts", "customer_email", "failure_code", "routing_reason"];
  const lines = rows.map((p) =>
    [p.id, p.reference, p.createdAt.toISOString(), sar(p.amount), p.currency, p.method, p.gateway, p.status, sar(p.fee), sar(p.refundedAmount),
     sar(p.status === "FAILED" ? 0 : p.amount - p.fee - p.refundedAmount), p._count.attempts, p.customerEmail, p.failureCode, p.routingReason]
      .map(csvCell).join(","),
  );

  await db.auditLog.create({
    data: { merchantId: m.merchantId, userId: session.user.id, action: "payments.exported", ip: clientIp(req.headers), metadata: { rows: rows.length, filters: { ...f } } },
  });

  // BOM so Excel opens Arabic text correctly
  const body = "﻿" + [header.join(","), ...lines].join("\r\n");
  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="payments-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
