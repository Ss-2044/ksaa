import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({ // Errors are thrown to callers (and handled there, e.g. idempotency races); only log warnings outside dev
  log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["warn"] });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
