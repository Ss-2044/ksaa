import type { GatewayProvider, PaymentMethod } from "@prisma/client";

export const GATEWAYS: GatewayProvider[] = ["MOYASAR", "HYPERPAY", "TAP", "GEIDEA"];
export const METHODS: PaymentMethod[] = ["MADA", "VISA", "MASTERCARD", "APPLE_PAY"];

export const gatewayLabel: Record<GatewayProvider, { ar: string; en: string }> = {
  MOYASAR: { ar: "ميسر", en: "Moyasar" },
  HYPERPAY: { ar: "هايبرباي", en: "HyperPay" },
  TAP: { ar: "تاب", en: "Tap" },
  GEIDEA: { ar: "جيديا", en: "Geidea" },
};

export const methodLabel: Record<PaymentMethod, { ar: string; en: string }> = {
  MADA: { ar: "مدى", en: "mada" },
  VISA: { ar: "فيزا", en: "Visa" },
  MASTERCARD: { ar: "ماستركارد", en: "Mastercard" },
  APPLE_PAY: { ar: "Apple Pay", en: "Apple Pay" },
};

/**
 * Illustrative default fee schedule (NOT official gateway pricing — demo data only).
 * percentBps: 100 = 1%; fixed/cap in halalas.
 */
export const DEFAULT_FEES: Record<GatewayProvider, Record<PaymentMethod, { percentBps: number; fixedFee: number; capFee?: number }>> = {
  MOYASAR: {
    MADA: { percentBps: 100, fixedFee: 0, capFee: 1000 },
    VISA: { percentBps: 275, fixedFee: 100 },
    MASTERCARD: { percentBps: 275, fixedFee: 100 },
    APPLE_PAY: { percentBps: 275, fixedFee: 100 },
  },
  HYPERPAY: {
    MADA: { percentBps: 85, fixedFee: 50, capFee: 1200 },
    VISA: { percentBps: 250, fixedFee: 100 },
    MASTERCARD: { percentBps: 250, fixedFee: 100 },
    APPLE_PAY: { percentBps: 260, fixedFee: 100 },
  },
  TAP: {
    MADA: { percentBps: 100, fixedFee: 0 },
    VISA: { percentBps: 265, fixedFee: 100 },
    MASTERCARD: { percentBps: 265, fixedFee: 100 },
    APPLE_PAY: { percentBps: 240, fixedFee: 100 },
  },
  GEIDEA: {
    MADA: { percentBps: 80, fixedFee: 0, capFee: 1500 },
    VISA: { percentBps: 230, fixedFee: 150 },
    MASTERCARD: { percentBps: 240, fixedFee: 150 },
    APPLE_PAY: { percentBps: 250, fixedFee: 150 },
  },
};

/** Simulated base success rates used by mock adapters & seed. */
export const MOCK_SUCCESS_RATE: Record<GatewayProvider, number> = {
  MOYASAR: 0.94,
  HYPERPAY: 0.91,
  TAP: 0.93,
  GEIDEA: 0.89,
};
