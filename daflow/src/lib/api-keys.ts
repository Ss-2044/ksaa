import type { ApiKeyMode } from "@prisma/client";
import { randomToken, sha256 } from "@/lib/crypto";

export const PREFIX_LENGTH = 14;

/** Returns the full secret (show once) + what we store (prefix for display, SHA-256 hash for lookup). */
export function generateApiKey(mode: ApiKeyMode) {
  const secret = `dk_${mode === "LIVE" ? "live" : "test"}_${randomToken(24)}`;
  return { secret, prefix: secret.slice(0, PREFIX_LENGTH), hash: sha256(secret) };
}
