import { afterEach, describe, expect, it, vi } from "vitest";
import { decrypt, encrypt } from "@/lib/crypto";

const OLD = Buffer.alloc(32, 1).toString("base64");
const NEW = Buffer.alloc(32, 2).toString("base64");
afterEach(() => vi.unstubAllEnvs());

describe("encryption key rotation", () => {
  it("decrypts old ciphertext during rotation via ENCRYPTION_KEY_PREVIOUS", () => {
    vi.stubEnv("ENCRYPTION_KEY", OLD);
    const legacy = encrypt("sk_test_secret");
    vi.stubEnv("ENCRYPTION_KEY", NEW);
    expect(() => decrypt(legacy)).toThrow();
    vi.stubEnv("ENCRYPTION_KEY_PREVIOUS", OLD);
    expect(decrypt(legacy)).toBe("sk_test_secret");
    // New writes use the new key only
    const fresh = encrypt("x");
    vi.stubEnv("ENCRYPTION_KEY_PREVIOUS", "");
    expect(decrypt(fresh)).toBe("x");
  });
  it("rejects keys of the wrong length", () => {
    vi.stubEnv("ENCRYPTION_KEY", Buffer.alloc(16).toString("base64"));
    expect(() => encrypt("x")).toThrow(/32 bytes/);
  });
});
