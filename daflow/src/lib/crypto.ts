import { createCipheriv, createDecipheriv, createHash, randomBytes, timingSafeEqual } from "node:crypto";

function parseKey(name: string, raw: string): Buffer {
  const buf = Buffer.from(raw, "base64");
  if (buf.length !== 32) throw new Error(`${name} must be 32 bytes (base64)`);
  return buf;
}

function key(): Buffer {
  const raw = process.env.ENCRYPTION_KEY;
  if (!raw) throw new Error("ENCRYPTION_KEY is not set");
  return parseKey("ENCRYPTION_KEY", raw);
}

/** Current key first, then ENCRYPTION_KEY_PREVIOUS (set during rotation; see `npm run keys:rotate`). */
function decryptionKeys(): Buffer[] {
  const prev = process.env.ENCRYPTION_KEY_PREVIOUS;
  return prev ? [key(), parseKey("ENCRYPTION_KEY_PREVIOUS", prev)] : [key()];
}

/** AES-256-GCM. Output: iv:tag:ciphertext (base64). */
export function encrypt(plain: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const enc = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), enc].map((b) => b.toString("base64")).join(":");
}

export function decrypt(payload: string): string {
  const [iv, tag, enc] = payload.split(":").map((p) => Buffer.from(p, "base64"));
  let lastError: unknown;
  for (const k of decryptionKeys()) {
    try {
      const decipher = createDecipheriv("aes-256-gcm", k, iv);
      decipher.setAuthTag(tag);
      return Buffer.concat([decipher.update(enc), decipher.final()]).toString("utf8");
    } catch (e) {
      lastError = e; // GCM auth tag mismatch → wrong key (or tampered data); try the next key
    }
  }
  throw lastError;
}

export const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

export function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a), bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

export const randomToken = (bytes = 24) => randomBytes(bytes).toString("base64url");
