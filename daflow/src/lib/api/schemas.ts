import { z } from "zod";
import { allowLocalUrls } from "@/lib/env";

const devHttp = (u: URL) => allowLocalUrls() && (u.hostname === "localhost" || u.hostname === "127.0.0.1");

export const callbackUrl = z.url().max(500).refine((v) => {
  const u = new URL(v);
  return u.protocol === "https:" || devHttp(u);
}, "callback_url must be an https URL");

export const createPaymentSchema = z.object({
  amount: z.number().int("amount must be an integer in halalas").min(100, "minimum amount is 100 halalas (1 SAR)").max(100_000_000),
  currency: z.literal("SAR").default("SAR"),
  method: z.enum(["mada", "visa", "mastercard", "apple_pay"]),
  description: z.string().max(255).optional(),
  reference: z.string().max(64).optional(),
  callback_url: callbackUrl.optional(),
  customer: z.object({ email: z.email().max(200).optional() }).optional(),
  metadata: z.record(z.string().max(40), z.union([z.string().max(500), z.number(), z.boolean()]))
    .refine((m) => Object.keys(m).length <= 20, "metadata supports up to 20 keys").optional(),
  /** Sandbox only: force failure scenarios to test failover */
  simulate: z.enum(["first_gateway_down", "all_gateways_down"]).optional(),
}).strict();

export const refundSchema = z.object({
  amount: z.number().int().positive().optional(),
  reason: z.string().max(255).optional(),
}).strict();

export const idempotencyKey = z.string().min(1).max(255).regex(/^[A-Za-z0-9._:-]+$/);

export function zodMessage(e: z.ZodError) {
  return e.issues.map((i) => `${i.path.join(".") || "body"}: ${i.message}`).join("; ");
}
