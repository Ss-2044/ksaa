/**
 * Re-encrypt every stored secret with the current ENCRYPTION_KEY.
 *
 *  1. Set ENCRYPTION_KEY_PREVIOUS = the old key, ENCRYPTION_KEY = a new key (openssl rand -base64 32)
 *  2. npm run keys:rotate
 *  3. Once it reports 0 failures, remove ENCRYPTION_KEY_PREVIOUS.
 */
import { PrismaClient } from "@prisma/client";
import { decrypt, encrypt } from "../src/lib/crypto";

const db = new PrismaClient();

async function main() {
  if (!process.env.ENCRYPTION_KEY_PREVIOUS) console.warn("ENCRYPTION_KEY_PREVIOUS is not set — re-encrypting with the same key.");
  let ok = 0, failed = 0;

  for (const c of await db.gatewayConnection.findMany({ where: { encryptedCredentials: { not: null } } })) {
    try { await db.gatewayConnection.update({ where: { id: c.id }, data: { encryptedCredentials: encrypt(decrypt(c.encryptedCredentials!)) } }); ok++; }
    catch { failed++; console.error(`gateway connection ${c.id}: cannot decrypt with either key`); }
  }
  for (const w of await db.webhookEndpoint.findMany()) {
    try { await db.webhookEndpoint.update({ where: { id: w.id }, data: { encryptedSecret: encrypt(decrypt(w.encryptedSecret)) } }); ok++; }
    catch { failed++; console.error(`webhook endpoint ${w.id}: cannot decrypt with either key`); }
  }
  await db.auditLog.create({ data: { action: "system.encryption_key_rotated", metadata: { reencrypted: ok, failed } } });
  console.log(`Re-encrypted ${ok} secrets, ${failed} failures.`);
  if (failed) process.exitCode = 1;
}

main().finally(() => db.$disconnect());
