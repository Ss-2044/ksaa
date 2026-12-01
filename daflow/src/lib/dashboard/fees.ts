import "server-only";
import type { GatewayProvider, PaymentMethod } from "@prisma/client";
import { db } from "@/lib/db";
import type { FeeRule } from "@/lib/money";
import { DEFAULT_FEES } from "@/lib/gateways-meta";

export type FeeTable = Record<GatewayProvider, Partial<Record<PaymentMethod, FeeRule>>>;

/**
 * Fee rates, most specific wins: merchant contract rates → platform rates in the DB → built-in defaults.
 * The built-in layer means routing by fee works on a fresh database (no seed required).
 */
export async function feeTable(merchantId: string): Promise<FeeTable> {
  const rows = await db.feeSchedule.findMany({ where: { OR: [{ merchantId: null }, { merchantId }] }, orderBy: { merchantId: { sort: "asc", nulls: "first" } } });
  const table = structuredClone(DEFAULT_FEES) as FeeTable;
  for (const r of rows) table[r.provider][r.method] = { percentBps: r.percentBps, fixedFee: r.fixedFee, capFee: r.capFee };
  return table;
}
