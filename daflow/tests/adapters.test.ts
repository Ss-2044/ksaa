import { afterEach, describe, expect, it, vi } from "vitest";
import { createMockAdapter, mockWebhookSecret, signMockWebhook } from "@/lib/gateways/mock";
import { moyasarAdapter } from "@/lib/gateways/moyasar";

const creds = { publishableKey: "pk_test_abc", secretKey: "sk_test_xyz", webhookSecret: "whs_123", sandbox: true };
const input = { paymentId: "pay_1", amount: 24900, currency: "SAR", method: "MADA" as const, returnUrl: "https://daflow.example/r/pay_1", idempotencyKey: "pay_1:1", reference: "ORD-1" };
afterEach(() => vi.restoreAllMocks());

describe("mock adapter", () => {
  const a = createMockAdapter("TAP");
  it("simulate=first_gateway_down fails only the first attempt, retryably", async () => {
    const r1 = await a.createPayment({ ...input, simulate: "first_gateway_down" }, creds);
    expect(r1).toMatchObject({ ok: false, retryable: true });
    vi.spyOn(Math, "random").mockReturnValue(0.99); // no random technical failure
    const r2 = await a.createPayment({ ...input, idempotencyKey: "pay_1:2", simulate: "first_gateway_down" }, creds);
    expect(r2).toMatchObject({ ok: true, status: "pending" });
  });
  it("verifies webhook signatures and rejects tampering", () => {
    const body = JSON.stringify({ id: "evt_1", type: "payment.paid", data: { id: "mock_tap_x" } });
    const sig = signMockWebhook(body, mockWebhookSecret("TAP", creds));
    expect(a.parseWebhook(body, new Headers({ "x-mock-signature": sig }), creds)?.type).toBe("payment.succeeded");
    expect(a.parseWebhook(body.replace("paid", "failed"), new Headers({ "x-mock-signature": sig }), creds)).toBeNull();
    expect(a.parseWebhook(body, new Headers(), creds)).toBeNull();
  });
  it("rejects malformed credentials", async () => {
    expect((await a.verifyCredentials({ ...creds, secretKey: "nope" })).ok).toBe(false);
  });
});

describe("moyasar adapter (HTTP mocked)", () => {
  it("creates a hosted invoice with Basic auth and halalas", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify({ id: "inv_1", status: "initiated", url: "https://checkout.moyasar.com/invoices/inv_1" }), { status: 201 }));
    const r = await moyasarAdapter.createPayment(input, creds);
    expect(r).toEqual({ ok: true, status: "pending", gatewayPaymentId: "inv_1", redirectUrl: "https://checkout.moyasar.com/invoices/inv_1" });
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toMatch(/\/v1\/invoices$/);
    expect((init.headers as Record<string, string>).Authorization).toBe(`Basic ${Buffer.from("sk_test_xyz:").toString("base64")}`);
    const body = JSON.parse(String(init.body));
    expect(body).toMatchObject({ amount: 24900, currency: "SAR", callback_url: input.returnUrl, metadata: { daflow_payment_id: "pay_1" } });
    expect(JSON.stringify(body)).not.toMatch(/card|cvv|number/i);
  });
  it("classifies 5xx and network errors as retryable (failover), 422 as not", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(new Response("{}", { status: 503 }));
    expect(await moyasarAdapter.createPayment(input, creds)).toMatchObject({ ok: false, retryable: true });
    vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(new Error("ETIMEDOUT"));
    expect(await moyasarAdapter.createPayment(input, creds)).toMatchObject({ ok: false, retryable: true, errorCode: "gateway_timeout" });
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(new Response(JSON.stringify({ type: "invalid_request_error" }), { status: 422 }));
    expect(await moyasarAdapter.createPayment(input, creds)).toMatchObject({ ok: false, retryable: false });
  });
  it("authenticates webhooks by secret_token", () => {
    const body = (token: string) => JSON.stringify({ id: "evt_9", type: "payment_paid", secret_token: token, data: { id: "pay_x", invoice_id: "inv_1" } });
    expect(moyasarAdapter.parseWebhook(body("whs_123"), new Headers(), creds)).toMatchObject({ type: "payment.succeeded", gatewayPaymentId: "inv_1" });
    expect(moyasarAdapter.parseWebhook(body("wrong"), new Headers(), creds)).toBeNull();
    expect(moyasarAdapter.parseWebhook(body("whs_123"), new Headers(), { ...creds, webhookSecret: undefined })).toBeNull();
  });
});
