import type { Prisma, GatewayProvider, PaymentMethod, PaymentStatus } from "@prisma/client";
import { GATEWAYS, METHODS } from "@/lib/gateways-meta";

export const STATUSES: PaymentStatus[] = ["SUCCEEDED", "FAILED", "PENDING", "REFUNDED", "PARTIALLY_REFUNDED"];
export const PAGE_SIZE = 25;

export type PaymentFilters = {
  from?: string; to?: string; gateway?: GatewayProvider; status?: PaymentStatus; method?: PaymentMethod; q?: string; page: number;
};

const isDate = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export function parsePaymentFilters(sp: Record<string, string | string[] | undefined>): PaymentFilters {
  const g = one(sp.gateway), s = one(sp.status), m = one(sp.method), q = one(sp.q)?.trim();
  return {
    from: isDate(one(sp.from)) ? one(sp.from) : undefined,
    to: isDate(one(sp.to)) ? one(sp.to) : undefined,
    gateway: GATEWAYS.includes(g as GatewayProvider) ? (g as GatewayProvider) : undefined,
    status: STATUSES.includes(s as PaymentStatus) ? (s as PaymentStatus) : undefined,
    method: METHODS.includes(m as PaymentMethod) ? (m as PaymentMethod) : undefined,
    q: q ? q.slice(0, 100) : undefined,
    page: Math.max(1, Number.parseInt(one(sp.page) ?? "1") || 1),
  };
}

/** Dates are interpreted as whole days in Riyadh time (UTC+3). */
export function paymentWhere(merchantId: string, f: PaymentFilters): Prisma.PaymentWhereInput {
  return {
    merchantId,
    ...(f.from || f.to
      ? { createdAt: { ...(f.from && { gte: new Date(`${f.from}T00:00:00+03:00`) }), ...(f.to && { lte: new Date(`${f.to}T23:59:59.999+03:00`) }) } }
      : {}),
    ...(f.gateway && { gateway: f.gateway }),
    ...(f.status && { status: f.status }),
    ...(f.method && { method: f.method }),
    ...(f.q && {
      OR: [
        { reference: { contains: f.q, mode: "insensitive" } },
        { id: { startsWith: f.q } },
        { customerEmail: { contains: f.q, mode: "insensitive" } },
        { gatewayPaymentId: { contains: f.q } },
      ],
    }),
  };
}

export function filtersToQuery(f: PaymentFilters, overrides: Partial<PaymentFilters> = {}) {
  const merged = { ...f, ...overrides };
  const q: Record<string, string> = {};
  for (const k of ["from", "to", "gateway", "status", "method", "q"] as const) if (merged[k]) q[k] = String(merged[k]);
  if (merged.page > 1) q.page = String(merged.page);
  return q;
}
