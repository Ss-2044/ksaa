-- Platform default fee schedule (illustrative rates; same values as DEFAULT_FEES in src/lib/gateways-meta.ts).
-- Inserted only where no platform-level row exists, so existing data and manual changes are kept.
INSERT INTO "FeeSchedule" (id, "merchantId", provider, method, "percentBps", "fixedFee", "capFee")
SELECT v.id, NULL, v.provider, v.method, v.bps, v.fixed, v.cap
FROM (VALUES
  ('fee_default_moyasar_mada', 'MOYASAR'::"GatewayProvider", 'MADA'::"PaymentMethod", 100, 0, 1000),
  ('fee_default_moyasar_visa', 'MOYASAR'::"GatewayProvider", 'VISA'::"PaymentMethod", 275, 100, NULL::int),
  ('fee_default_moyasar_mastercard', 'MOYASAR'::"GatewayProvider", 'MASTERCARD'::"PaymentMethod", 275, 100, NULL::int),
  ('fee_default_moyasar_apple_pay', 'MOYASAR'::"GatewayProvider", 'APPLE_PAY'::"PaymentMethod", 275, 100, NULL::int),
  ('fee_default_hyperpay_mada', 'HYPERPAY'::"GatewayProvider", 'MADA'::"PaymentMethod", 85, 50, 1200),
  ('fee_default_hyperpay_visa', 'HYPERPAY'::"GatewayProvider", 'VISA'::"PaymentMethod", 250, 100, NULL::int),
  ('fee_default_hyperpay_mastercard', 'HYPERPAY'::"GatewayProvider", 'MASTERCARD'::"PaymentMethod", 250, 100, NULL::int),
  ('fee_default_hyperpay_apple_pay', 'HYPERPAY'::"GatewayProvider", 'APPLE_PAY'::"PaymentMethod", 260, 100, NULL::int),
  ('fee_default_tap_mada', 'TAP'::"GatewayProvider", 'MADA'::"PaymentMethod", 100, 0, NULL::int),
  ('fee_default_tap_visa', 'TAP'::"GatewayProvider", 'VISA'::"PaymentMethod", 265, 100, NULL::int),
  ('fee_default_tap_mastercard', 'TAP'::"GatewayProvider", 'MASTERCARD'::"PaymentMethod", 265, 100, NULL::int),
  ('fee_default_tap_apple_pay', 'TAP'::"GatewayProvider", 'APPLE_PAY'::"PaymentMethod", 240, 100, NULL::int),
  ('fee_default_geidea_mada', 'GEIDEA'::"GatewayProvider", 'MADA'::"PaymentMethod", 80, 0, 1500),
  ('fee_default_geidea_visa', 'GEIDEA'::"GatewayProvider", 'VISA'::"PaymentMethod", 230, 150, NULL::int),
  ('fee_default_geidea_mastercard', 'GEIDEA'::"GatewayProvider", 'MASTERCARD'::"PaymentMethod", 240, 150, NULL::int),
  ('fee_default_geidea_apple_pay', 'GEIDEA'::"GatewayProvider", 'APPLE_PAY'::"PaymentMethod", 250, 150, NULL::int)
) AS v(id, provider, method, bps, fixed, cap)
WHERE NOT EXISTS (
  SELECT 1 FROM "FeeSchedule" f WHERE f."merchantId" IS NULL AND f.provider = v.provider AND f.method = v.method
);
