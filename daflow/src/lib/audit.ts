import "server-only";
import { headers } from "next/headers";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { clientIp } from "@/lib/rate-limit";

/** Record a sensitive action. Never include secrets in metadata. */
export async function audit(entry: { action: string; merchantId?: string | null; userId?: string | null; target?: string; metadata?: Prisma.InputJsonValue }) {
  let ip: string | undefined;
  try { ip = clientIp(await headers()); } catch { /* outside a request */ }
  await db.auditLog.create({ data: { ...entry, ip } });
}
