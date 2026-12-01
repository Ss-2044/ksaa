"use server";
import { headers } from "next/headers";
import { z } from "zod";
import { db } from "@/lib/db";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  type: z.enum(["demo", "sales", "support"]),
  name: z.string().trim().min(2, "name").max(100),
  email: z.email("email").max(200),
  phone: z.string().trim().regex(/^(?:\+?966|0)?5\d{8}$/, "phone").optional().or(z.literal("")),
  company: z.string().trim().max(150).optional(),
  monthlyVolume: z.enum(["lt100k", "100k-500k", "500k-2m", "gt2m"]).optional().or(z.literal("")),
  message: z.string().trim().max(2000).optional(),
});

export type ContactState = {
  status: "idle" | "success" | "error" | "rate_limited";
  fieldErrors?: Partial<Record<"name" | "email" | "phone", string>>;
  /** Echo submitted values so the form keeps them after a failed submit */
  values?: Record<string, string>;
};

export async function submitLead(_prev: ContactState, formData: FormData): Promise<ContactState> {
  // Honeypot: bots fill hidden fields
  if (formData.get("website")) return { status: "success" };

  const values = Object.fromEntries(
    [...formData.entries()].filter(([k, v]) => !k.startsWith("$") && typeof v === "string").map(([k, v]) => [k, String(v).slice(0, 2000)]),
  );
  const ip = clientIp(await headers());
  if (!(await rateLimit(`lead:${ip}`, 5, 10 * 60_000)).ok) return { status: "rate_limited", values };

  const parsed = schema.safeParse(values);
  if (!parsed.success) {
    const fieldErrors: ContactState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const k = issue.path[0] as "name" | "email" | "phone";
      if (["name", "email", "phone"].includes(k)) fieldErrors[k] = issue.message;
    }
    return { status: "error", fieldErrors, values };
  }

  const d = parsed.data;
  await db.lead.create({
    data: {
      type: d.type, name: d.name, email: d.email.toLowerCase(),
      phone: d.phone || null, company: d.company || null,
      monthlyVolume: d.monthlyVolume || null, message: d.message || null,
    },
  });
  return { status: "success" };
}
