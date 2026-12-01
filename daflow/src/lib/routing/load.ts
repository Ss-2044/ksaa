import "server-only";
import type { GatewayProvider, PaymentMethod } from "@prisma/client";
import { db } from "@/lib/db";
import { feeTable } from "@/lib/dashboard/fees";
import { decide, type Decision } from "./engine";

/** Gathers the engine's inputs for a merchant and returns the decision. */
export async function route(merchantId: string, p: { amount: number; method: PaymentMethod; currency: string }): Promise<Decision> {
  const since = new Date(Date.now() - 7 * 86_400_000);
  const [rules, conns, fees, stats] = await Promise.all([
    db.routingRule.findMany({ where: { merchantId, enabled: true } }),
    db.gatewayConnection.findMany({ where: { merchantId, status: "CONNECTED", encryptedCredentials: { not: null } }, select: { provider: true } }),
    feeTable(merchantId),
    db.$queryRaw<{ gateway: GatewayProvider; attempts: bigint; ok: bigint }[]>`
      SELECT a.gateway, count(*) AS attempts, count(*) FILTER (WHERE a.status = 'SUCCEEDED') AS ok
      FROM "PaymentAttempt" a JOIN "Payment" p ON p.id = a."paymentId"
      WHERE p."merchantId" = ${merchantId} AND a."createdAt" >= ${since} AND a.status <> 'PENDING'
      GROUP BY a.gateway`,
  ]);
  return decide({
    ...p,
    rules,
    connected: conns.map((c) => c.provider),
    fees,
    stats: Object.fromEntries(stats.map((s) => [s.gateway, { attempts: Number(s.attempts), succeeded: Number(s.ok) }])),
  });
}
