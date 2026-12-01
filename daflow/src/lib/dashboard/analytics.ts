import "server-only";
import { Prisma, type GatewayProvider, type PaymentMethod } from "@prisma/client";
import { db } from "@/lib/db";

type Totals = { count: number; ok: number; volume: number; fees: number };

async function totals(merchantId: string, from: Date, to: Date): Promise<Totals> {
  const [r] = await db.$queryRaw<{ count: bigint; ok: bigint; volume: bigint | null; fees: bigint | null }[]>`
    SELECT count(*)                                                     AS count,
           count(*) FILTER (WHERE status NOT IN ('FAILED','PENDING'))   AS ok,
           sum(amount - "refundedAmount") FILTER (WHERE status NOT IN ('FAILED','PENDING')) AS volume,
           sum(fee)                                                     AS fees
    FROM "Payment" WHERE "merchantId" = ${merchantId} AND "createdAt" >= ${from} AND "createdAt" < ${to}`;
  return { count: Number(r.count), ok: Number(r.ok), volume: Number(r.volume ?? 0), fees: Number(r.fees ?? 0) };
}

/** What the same successful payments would have cost through each single gateway (platform default fees). */
export async function singleGatewayCosts(merchantId: string, from: Date, to: Date) {
  const rows = await db.$queryRaw<{ provider: GatewayProvider; cost: bigint }[]>`
    SELECT f.provider,
           sum(LEAST(round(p.amount * f."percentBps" / 10000.0) + f."fixedFee", COALESCE(f."capFee", 2147483647)))::bigint AS cost
    FROM "Payment" p
    JOIN "FeeSchedule" f ON f.method = p.method AND f."merchantId" IS NULL
    WHERE p."merchantId" = ${merchantId} AND p."createdAt" >= ${from} AND p."createdAt" < ${to}
      AND p.status NOT IN ('FAILED','PENDING')
    GROUP BY f.provider ORDER BY cost ASC`;
  return rows.map((r) => ({ provider: r.provider, cost: Number(r.cost) }));
}

export async function overview(merchantId: string, from: Date, to: Date, prevFrom: Date) {
  const [cur, prev, singles, recovered, daily, byGateway, byMethod] = await Promise.all([
    totals(merchantId, from, to),
    totals(merchantId, prevFrom, from),
    singleGatewayCosts(merchantId, from, to),
    db.$queryRaw<{ n: bigint }[]>`
      SELECT count(DISTINCT a."paymentId") AS n FROM "PaymentAttempt" a
      JOIN "Payment" p ON p.id = a."paymentId"
      WHERE p."merchantId" = ${merchantId} AND p."createdAt" >= ${from} AND p."createdAt" < ${to}
        AND a.sequence > 1 AND a.status = 'SUCCEEDED'`,
    db.$queryRaw<{ day: Date; volume: bigint | null; count: bigint; ok: bigint }[]>`
      SELECT (p."createdAt" AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Riyadh')::date AS day,
             sum(amount - "refundedAmount") FILTER (WHERE status NOT IN ('FAILED','PENDING')) AS volume,
             count(*) AS count,
             count(*) FILTER (WHERE status NOT IN ('FAILED','PENDING')) AS ok
      FROM "Payment" p WHERE "merchantId" = ${merchantId} AND "createdAt" >= ${from} AND "createdAt" < ${to}
      GROUP BY 1 ORDER BY 1`,
    db.$queryRaw<{ gateway: GatewayProvider; volume: bigint; count: bigint }[]>`
      SELECT gateway, sum(amount - "refundedAmount") AS volume, count(*) AS count FROM "Payment"
      WHERE "merchantId" = ${merchantId} AND "createdAt" >= ${from} AND "createdAt" < ${to}
        AND status NOT IN ('FAILED','PENDING') AND gateway IS NOT NULL
      GROUP BY gateway ORDER BY volume DESC`,
    db.$queryRaw<{ method: PaymentMethod; volume: bigint; count: bigint }[]>`
      SELECT method, sum(amount - "refundedAmount") AS volume, count(*) AS count FROM "Payment"
      WHERE "merchantId" = ${merchantId} AND "createdAt" >= ${from} AND "createdAt" < ${to}
        AND status NOT IN ('FAILED','PENDING')
      GROUP BY method ORDER BY volume DESC`,
  ]);

  const bestSingle = singles[0] ?? null;
  return {
    cur, prev,
    savings: bestSingle ? Math.max(0, bestSingle.cost - cur.fees) : 0,
    bestSingle,
    recovered: Number(recovered[0]?.n ?? 0),
    daily: daily.map((d) => ({
      day: d.day.toISOString().slice(0, 10),
      volume: Number(d.volume ?? 0) / 100,
      successRate: Number(d.count) ? Number(d.ok) / Number(d.count) : 0,
    })),
    byGateway: byGateway.map((g) => ({ gateway: g.gateway, volume: Number(g.volume), count: Number(g.count) })),
    byMethod: byMethod.map((m) => ({ method: m.method, volume: Number(m.volume), count: Number(m.count) })),
  };
}

/** Per-gateway success rate & volume over a window (used by gateways page and HIGHEST_SUCCESS routing). */
export async function gatewayStats(merchantId: string, from: Date) {
  const rows = await db.$queryRaw<{ gateway: GatewayProvider; attempts: bigint; ok: bigint; volume: bigint | null }[]>`
    SELECT a.gateway, count(*) AS attempts, count(*) FILTER (WHERE a.status = 'SUCCEEDED') AS ok,
           sum(p.amount) FILTER (WHERE a.status = 'SUCCEEDED') AS volume
    FROM "PaymentAttempt" a JOIN "Payment" p ON p.id = a."paymentId"
    WHERE p."merchantId" = ${merchantId} AND a."createdAt" >= ${from}
    GROUP BY a.gateway`;
  return Object.fromEntries(
    rows.map((r) => [r.gateway, { attempts: Number(r.attempts), successRate: Number(r.attempts) ? Number(r.ok) / Number(r.attempts) : 0, volume: Number(r.volume ?? 0) }]),
  ) as Partial<Record<GatewayProvider, { attempts: number; successRate: number; volume: number }>>;
}

export { Prisma };
