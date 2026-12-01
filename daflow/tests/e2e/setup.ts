/**
 * Prepares the demo merchant for the API e2e run: a fresh test key, a revoked key and a webhook endpoint
 * pointing at the local receiver. Prints JSON for the runner. Usage: npx tsx tests/e2e/setup.ts
 */
import { PrismaClient } from "@prisma/client";
import { generateApiKey } from "../../src/lib/api-keys";
import { encrypt, randomToken } from "../../src/lib/crypto";

const db = new PrismaClient();
const main = async () => {
  const m = await db.membership.findFirstOrThrow({ where: { user: { email: "demo@daflow.sa" } } });
  const key = generateApiKey("TEST");
  const revoked = generateApiKey("TEST");
  await db.apiKey.create({ data: { merchantId: m.merchantId, name: "e2e", mode: "TEST", prefix: key.prefix, hash: key.hash } });
  await db.apiKey.create({ data: { merchantId: m.merchantId, name: "e2e-revoked", mode: "TEST", prefix: revoked.prefix, hash: revoked.hash, revokedAt: new Date() } });
  const webhookSecret = `whsec_${randomToken(24)}`;
  await db.webhookEndpoint.deleteMany({ where: { merchantId: m.merchantId, url: { startsWith: "http://localhost:4010" } } });
  await db.webhookEndpoint.create({
    data: { merchantId: m.merchantId, url: "http://localhost:4010/hook", encryptedSecret: encrypt(webhookSecret), events: ["payment.succeeded", "payment.failed", "payment.failover", "refund.created"] },
  });
  console.log(JSON.stringify({ key: key.secret, revokedKey: revoked.secret, webhookSecret }));
};
main().finally(() => db.$disconnect());
