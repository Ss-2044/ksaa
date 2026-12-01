import "server-only";
import type { GatewayProvider, PaymentMethod } from "@prisma/client";
import { db } from "@/lib/db";
import type { FeeRule } from "@/lib/money";

export type FeeTable = Record<GatewayProvider, Partial<Record<PaymentMethod, FeeRule>>>;

/** Platform defaults, overridden by merchant-specific contract rates when present. */
export async function feeTable(merchantId: string): Promise<FeeTable> {
  const rows = await db.feeSchedule.findMany({ where: { OR: [{ merchantId: null }, { merchantId }] }, orderBy: { merchantId: { sort: "asc", nulls: "first" } } });
  const table = { MOYASAR: {}, HYPERPAY: {}, TAP: {}, GEIDEA: {} } as FeeTable;
  for (const r of rows) table[r.provider][r.method] = { percentBps: r.percentBps, fixedFee: r.fixedFee, capFee: r.capFee };
  return table;
}
