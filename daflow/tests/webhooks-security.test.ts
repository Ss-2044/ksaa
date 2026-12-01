import { describe, expect, it } from "vitest";
import { createHmac } from "node:crypto";
import { isPrivateAddress, signPayload } from "@/lib/webhooks/dispatch";
import { stableStringify } from "@/lib/payments/orchestrator";
import { csvCell } from "@/lib/csv";

describe("outbound webhook signing", () => {
  it("signs t.body with HMAC-SHA256 like the documented verifier expects", () => {
    const sig = signPayload('{"a":1}', "whsec_x", 1700000000);
    expect(sig).toBe(`t=1700000000,v1=${createHmac("sha256", "whsec_x").update('1700000000.{"a":1}').digest("hex")}`);
  });
});

describe("SSRF guard", () => {
  it.each(["127.0.0.1", "10.1.2.3", "172.16.0.1", "172.31.255.255", "192.168.1.1", "169.254.169.254", "::1", "fd00::1", "::ffff:10.0.0.1", "100.64.0.1"])(
    "blocks private address %s", (ip) => expect(isPrivateAddress(ip)).toBe(true),
  );
  it.each(["8.8.8.8", "172.32.0.1", "1.1.1.1", "2606:4700::1111"])("allows public address %s", (ip) => expect(isPrivateAddress(ip)).toBe(false));
});

describe("idempotency hashing", () => {
  it("ignores key order", () => {
    expect(stableStringify({ b: 1, a: { y: 2, x: [1, { d: 1, c: 2 }] } })).toBe(stableStringify({ a: { x: [1, { c: 2, d: 1 }], y: 2 }, b: 1 }));
  });
  it("treats undefined fields as absent", () => {
    expect(stableStringify({ a: 1, b: undefined })).toBe(stableStringify({ a: 1 }));
  });
});

describe("CSV export", () => {
  it("neutralises spreadsheet formulas and quotes", () => {
    expect(csvCell("=HYPERLINK(\"x\")")).toBe(`"'=HYPERLINK(""x"")"`);
    expect(csvCell("+966")).toBe("'+966");
    expect(csvCell("a,b")).toBe('"a,b"');
    expect(csvCell(null)).toBe("");
  });
});
