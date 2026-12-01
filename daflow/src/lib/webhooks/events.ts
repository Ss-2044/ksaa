export const WEBHOOK_EVENTS = ["payment.succeeded", "payment.failed", "payment.failover", "refund.created"] as const;
export type WebhookEvent = (typeof WEBHOOK_EVENTS)[number];
