import { beforeAll, describe, expect, it } from "vitest";
import { decrypt, encrypt, sha256 } from "@/lib/crypto";
import { calcFee, toHalalas } from "@/lib/money";

beforeAll(() => {
  process.env.ENCRYPTION_KEY = Buffer.alloc(32, 7).toString("base64");
});

describe("crypto", () => {
  it("round-trips AES-256-GCM and never returns plaintext", () => {
    const secret = JSON.stringify({ secretKey: "sk_test_123" });
    const enc = encrypt(secret);
    expect(enc).not.toContain("sk_test_123");
    expect(encrypt(secret)).not.toBe(enc); // random IV
    expect(decrypt(enc)).toBe(secret);
  });

  it("rejects tampered ciphertext", () => {
    const [iv, tag, data] = encrypt("hello").split(":");
    const flipped = Buffer.from(data, "base64");
    flipped[0] ^= 1;
    expect(() => decrypt([iv, tag, flipped.toString("base64")].join(":"))).toThrow();
  });

  it("hashes deterministically", () => {
    expect(sha256("a")).toBe(sha256("a"));
  });
});

describe("money", () => {
  it("converts SAR to halalas", () => expect(toHalalas(19.99)).toBe(1999));
  it("applies percent + fixed fee", () => expect(calcFee(10000, { percentBps: 275, fixedFee: 100 })).toBe(375));
  it("respects fee caps", () => expect(calcFee(500000, { percentBps: 100, fixedFee: 0, capFee: 1000 })).toBe(1000));
});
