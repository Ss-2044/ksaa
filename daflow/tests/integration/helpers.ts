import type { GatewayProvider } from "@prisma/client";
import { db } from "@/lib/db";
import { encrypt } from "@/lib/crypto";

/** A throwaway merchant with the given gateways connected (mock credentials). */
export async function makeMerchant(gateways: GatewayProvider[] = ["MOYASAR", "HYPERPAY", "TAP", "GEIDEA"]) {
  const merchant = await db.merchant.create({ data: { name: `itest-${Date.now()}-${Math.random().toString(36).slice(2, 7)}` } });
  for (const provider of gateways) {
    await db.gatewayConnection.create({
      data: { merchantId: merchant.id, provider, status: "CONNECTED", encryptedCredentials: encrypt(JSON.stringify({ publishableKey: "pk_test_it", secretKey: "sk_test_it" })) },
    });
  }
  return merchant;
}

export const cleanup = (merchantId: string) => db.merchant.delete({ where: { id: merchantId } });
