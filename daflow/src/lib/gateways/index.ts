import "server-only";
import type { GatewayProvider } from "@prisma/client";
import { decrypt } from "@/lib/crypto";
import { createMockAdapter } from "./mock";
import { moyasarAdapter } from "./moyasar";
import type { GatewayAdapter, GatewayCredentials } from "./types";

const mocks = Object.fromEntries(
  (["MOYASAR", "HYPERPAY", "TAP", "GEIDEA"] as GatewayProvider[]).map((p) => [p, createMockAdapter(p)]),
) as Record<GatewayProvider, GatewayAdapter>;

/**
 * Real adapters are opt-in per gateway via env, e.g. MOYASAR_ADAPTER=live.
 * Everything else uses the mock so the platform runs end-to-end without gateway accounts.
 */
export function getAdapter(provider: GatewayProvider): GatewayAdapter {
  if (provider === "MOYASAR" && process.env.MOYASAR_ADAPTER === "live") return moyasarAdapter;
  return mocks[provider];
}

export function readCredentials(conn: { encryptedCredentials: string | null; sandbox: boolean }): GatewayCredentials | null {
  if (!conn.encryptedCredentials) return null;
  const c = JSON.parse(decrypt(conn.encryptedCredentials));
  return { publishableKey: c.publishableKey, secretKey: c.secretKey, webhookSecret: c.webhookSecret, sandbox: conn.sandbox };
}

export type { GatewayAdapter, GatewayCredentials } from "./types";
