import type { GatewayProvider, PaymentMethod } from "@prisma/client";

/** Decrypted merchant credentials for one gateway. Never logged, never returned to clients. */
export type GatewayCredentials = {
  publishableKey: string;
  secretKey: string;
  webhookSecret?: string;
  sandbox: boolean;
};

export type CreatePaymentInput = {
  /** Our payment id — sent to the gateway as metadata/reference */
  paymentId: string;
  amount: number; // halalas
  currency: string;
  method: PaymentMethod;
  description?: string | null;
  reference?: string | null;
  customerEmail?: string | null;
  /** Where the gateway's hosted page returns the customer */
  returnUrl: string;
  /** Per-attempt idempotency key forwarded to gateways that support it */
  idempotencyKey: string;
  /** Test-mode only: force outcomes (see docs) */
  simulate?: SimulateMode;
};

export type SimulateMode = "first_gateway_down" | "all_gateways_down";

export type CreatePaymentResult =
  | { ok: true; gatewayPaymentId: string; status: "pending" | "succeeded"; redirectUrl?: string }
  | {
      ok: false;
      /** true = technical failure (timeout, 5xx, gateway down) → safe to fail over. false = do not retry elsewhere. */
      retryable: boolean;
      errorCode: string;
      errorMessage: string;
      gatewayPaymentId?: string;
    };

export type GatewayStatus = "pending" | "succeeded" | "failed" | "refunded";

/** Normalised inbound webhook event. */
export type GatewayEvent = {
  externalId: string; // gateway's event id (for de-duplication)
  type: "payment.succeeded" | "payment.failed" | "refund.succeeded" | "other";
  gatewayPaymentId: string;
  failureCode?: string;
  failureMessage?: string;
  raw: unknown;
};

export interface GatewayAdapter {
  readonly provider: GatewayProvider;
  /** "mock" adapters simulate the gateway; "live" adapters call the real (sandbox/production) API. */
  readonly kind: "mock" | "live";
  verifyCredentials(creds: GatewayCredentials): Promise<{ ok: true } | { ok: false; error: string }>;
  createPayment(input: CreatePaymentInput, creds: GatewayCredentials): Promise<CreatePaymentResult>;
  getStatus(gatewayPaymentId: string, creds: GatewayCredentials): Promise<GatewayStatus>;
  refund(gatewayPaymentId: string, amount: number, creds: GatewayCredentials): Promise<{ ok: true; refundId: string } | { ok: false; error: string }>;
  /**
   * Authenticate & parse an inbound webhook. Must return null when the signature/secret does not verify.
   * `creds` are the merchant's credentials for this gateway (resolved by the caller from the payment).
   */
  parseWebhook(rawBody: string, headers: Headers, creds: GatewayCredentials): GatewayEvent | null;
  /** Gateway payment id embedded in a webhook body, used to find the merchant before verification. */
  peekPaymentId(rawBody: string): string | null;
}
