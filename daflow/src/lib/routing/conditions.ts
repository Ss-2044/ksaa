import type { PaymentMethod } from "@prisma/client";
import { z } from "zod";
import { METHODS } from "@/lib/gateways-meta";

/** Amounts in halalas. Empty object = matches every payment. */
export const conditionsSchema = z.object({
  methods: z.array(z.enum(METHODS as [PaymentMethod, ...PaymentMethod[]])).optional(),
  minAmount: z.number().int().nonnegative().optional(),
  maxAmount: z.number().int().positive().optional(),
  currency: z.string().length(3).optional(),
});
export type RuleConditions = z.infer<typeof conditionsSchema>;

export function parseConditions(v: unknown): RuleConditions {
  const r = conditionsSchema.safeParse(v);
  return r.success ? r.data : {};
}

export function matchesConditions(c: RuleConditions, p: { method: PaymentMethod; amount: number; currency: string }) {
  if (c.methods?.length && !c.methods.includes(p.method)) return false;
  if (c.minAmount != null && p.amount < c.minAmount) return false;
  if (c.maxAmount != null && p.amount > c.maxAmount) return false;
  if (c.currency && c.currency !== p.currency) return false;
  return true;
}
