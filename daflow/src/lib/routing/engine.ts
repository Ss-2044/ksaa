import type { GatewayProvider, PaymentMethod, RoutingStrategy } from "@prisma/client";
import { calcFee, type FeeRule } from "@/lib/money";
import { matchesConditions, parseConditions } from "./conditions";

export type RuleInput = {
  id: string; name: string; priority: number; enabled: boolean; conditions: unknown;
  strategy: RoutingStrategy; gateway: GatewayProvider | null; fallbacks: GatewayProvider[];
};

export type DecideInput = {
  amount: number; method: PaymentMethod; currency: string;
  rules: RuleInput[];
  /** Gateways the merchant has connected with credentials, in any order */
  connected: GatewayProvider[];
  fees: Partial<Record<GatewayProvider, Partial<Record<PaymentMethod, FeeRule>>>>;
  /** Recent attempt stats per gateway (e.g. last 7 days) */
  stats: Partial<Record<GatewayProvider, { attempts: number; succeeded: number }>>;
};

export type Candidate = { gateway: GatewayProvider; fee: number | null; successRate: number };

export type Decision = {
  ruleId: string | null;
  ruleName: string | null;
  strategy: RoutingStrategy;
  /** Gateways to try, in order. order[0] is the primary choice; the rest are failover. */
  order: GatewayProvider[];
  candidates: Candidate[];
  /** Fixed gateway that was requested but isn't connected */
  skipped?: GatewayProvider;
};

export class NoGatewayError extends Error {
  constructor() { super("no_gateway_available"); }
}

/** Bayesian-smoothed success rate: with few attempts the estimate leans on a neutral 90% prior. */
const PRIOR = 0.9, PRIOR_WEIGHT = 20;
export const smoothedRate = (s?: { attempts: number; succeeded: number }) =>
  ((s?.succeeded ?? 0) + PRIOR * PRIOR_WEIGHT) / ((s?.attempts ?? 0) + PRIOR_WEIGHT);

/**
 * Pure routing decision — no I/O, fully deterministic for a given input.
 * 1. First enabled rule (by priority) whose conditions match.
 * 2. Rank connected gateways by the rule's strategy (default: LOWEST_FEE).
 * 3. Failover order = rule's explicit fallbacks (connected only); if none given, the remaining gateways by rank.
 */
export function decide(input: DecideInput): Decision {
  const connected = [...new Set(input.connected)];
  if (connected.length === 0) throw new NoGatewayError();

  const candidates: Candidate[] = connected.map((g) => {
    const rule = input.fees[g]?.[input.method];
    return { gateway: g, fee: rule ? calcFee(input.amount, rule) : null, successRate: smoothedRate(input.stats[g]) };
  });
  const byFee = (a: Candidate, b: Candidate) => (a.fee ?? Infinity) - (b.fee ?? Infinity) || b.successRate - a.successRate;
  const bySuccess = (a: Candidate, b: Candidate) => b.successRate - a.successRate || (a.fee ?? Infinity) - (b.fee ?? Infinity);

  const rule = [...input.rules]
    .filter((r) => r.enabled)
    .sort((a, b) => a.priority - b.priority)
    .find((r) => matchesConditions(parseConditions(r.conditions), input));

  const strategy: RoutingStrategy = rule?.strategy ?? "LOWEST_FEE";
  const ranked = [...candidates].sort(strategy === "HIGHEST_SUCCESS" ? bySuccess : byFee).map((c) => c.gateway);

  let primary: GatewayProvider;
  let skipped: GatewayProvider | undefined;
  if (strategy === "FIXED" && rule?.gateway) {
    if (connected.includes(rule.gateway)) primary = rule.gateway;
    else { skipped = rule.gateway; primary = (rule.fallbacks.find((g) => connected.includes(g)) ?? ranked[0]); }
  } else {
    primary = ranked[0];
  }

  const explicit = (rule?.fallbacks ?? []).filter((g) => connected.includes(g) && g !== primary);
  const fallbacks = explicit.length > 0 ? explicit : ranked.filter((g) => g !== primary);

  return {
    ruleId: rule?.id ?? null,
    ruleName: rule?.name ?? null,
    strategy,
    order: [primary, ...fallbacks],
    candidates: candidates.sort(byFee),
    ...(skipped && { skipped }),
  };
}

/** Short English explanation (API responses). The dashboard renders its own localised version. */
export function explain(d: Decision, fmt: (halalas: number) => string = (h) => `${(h / 100).toFixed(2)} SAR`) {
  const primary = d.candidates.find((c) => c.gateway === d.order[0]);
  const others = d.candidates.filter((c) => c.gateway !== d.order[0]);
  const rule = d.ruleName ? `rule "${d.ruleName}"` : "default rule";
  if (d.strategy === "FIXED") return `${rule}: fixed gateway ${d.order[0].toLowerCase()}${d.skipped ? ` (${d.skipped.toLowerCase()} not connected)` : ""}`;
  if (d.strategy === "HIGHEST_SUCCESS") {
    return `${rule}: highest success rate — ${d.order[0].toLowerCase()} ${(primary!.successRate * 100).toFixed(1)}%`;
  }
  const cheapestOther = others.find((c) => c.fee != null);
  return `${rule}: lowest fee — ${d.order[0].toLowerCase()} ${primary?.fee != null ? fmt(primary.fee) : "?"}` +
    (cheapestOther?.fee != null ? ` vs ${cheapestOther.gateway.toLowerCase()} ${fmt(cheapestOther.fee)}` : "");
}
