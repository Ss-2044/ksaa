/**
 * Seed: demo merchant + ~3 months of realistic SAR transactions.
 * Run: npm run db:seed   (idempotent: wipes the demo merchant first)
 */
import { PrismaClient, type GatewayProvider, type PaymentMethod, type Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import { encrypt, sha256, randomToken } from "../src/lib/crypto";
import { calcFee } from "../src/lib/money";
import { DEFAULT_FEES, GATEWAYS, METHODS, MOCK_SUCCESS_RATE, gatewayLabel } from "../src/lib/gateways-meta";

const db = new PrismaClient();

const DEMO_EMAIL = "demo@daflow.sa";
const DEMO_PASSWORD = "Demo@12345";
const DAYS = 90;

// Deterministic PRNG so the demo looks the same on every seed
let s = 20261201;
const rand = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
const pick = <T,>(items: [T, number][]): T => {
  let r = rand() * items.reduce((a, [, w]) => a + w, 0);
  for (const [v, w] of items) if ((r -= w) <= 0) return v;
  return items[0][0];
};
/** Log-normal-ish basket size in SAR, typical e-commerce in KSA */
const amountHalalas = () => {
  const u = Math.max(1e-9, rand()), v = rand();
  const z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  const sar = Math.min(8000, Math.max(9, Math.exp(5.1 + 0.85 * z)));
  // Prices often end in .00 / .95 / .99
  const whole = Math.floor(sar);
  return whole * 100 + pick<number>([[0, 5], [95, 2], [99, 3], [50, 1]]);
};

const feeFor = (g: GatewayProvider, m: PaymentMethod, amount: number) => calcFee(amount, DEFAULT_FEES[g][m]);
const cheapest = (m: PaymentMethod, amount: number) =>
  [...GATEWAYS].sort((a, b) => feeFor(a, m, amount) - feeFor(b, m, amount));

const ERRORS = [
  ["insufficient_funds", "Insufficient funds"],
  ["do_not_honor", "Issuer declined (do not honor)"],
  ["3ds_failed", "3-D Secure authentication failed"],
  ["gateway_timeout", "Gateway timeout"],
  ["expired_card", "Card expired"],
] as const;

async function main() {
  console.log("🌱 Seeding…");

  // Platform default fee schedule
  await db.feeSchedule.deleteMany({ where: { merchantId: null } });
  await db.feeSchedule.createMany({
    data: GATEWAYS.flatMap((provider) =>
      METHODS.map((method) => ({ provider, method, ...DEFAULT_FEES[provider][method] })),
    ),
  });

  // Reset demo user & merchant
  const existing = await db.user.findUnique({ where: { email: DEMO_EMAIL }, include: { memberships: true } });
  if (existing) {
    await db.merchant.deleteMany({ where: { id: { in: existing.memberships.map((m) => m.merchantId) } } });
    await db.user.delete({ where: { id: existing.id } });
  }

  const user = await db.user.create({
    data: { email: DEMO_EMAIL, name: "سارة العتيبي", passwordHash: await bcrypt.hash(DEMO_PASSWORD, 10) },
  });
  const merchant = await db.merchant.create({
    data: {
      name: "متجر نخلة",
      legalName: "شركة نخلة للتجارة الإلكترونية",
      commercialRegister: "1010123456",
      vatNumber: "300123456700003",
      website: "https://nakhla.example.sa",
      memberships: { create: { userId: user.id, role: "OWNER" } },
    },
  });

  const teammates = [
    ["fahad@nakhla.example.sa", "فهد القحطاني", "ADMIN"],
    ["dev@nakhla.example.sa", "نورة الشهري", "DEVELOPER"],
  ] as const;
  for (const [email, name, role] of teammates) {
    await db.user.deleteMany({ where: { email } });
    await db.user.create({
      data: {
        email, name, passwordHash: await bcrypt.hash(DEMO_PASSWORD, 10),
        memberships: { create: { merchantId: merchant.id, role } },
      },
    });
  }

  // Gateways (mock credentials, encrypted)
  for (const provider of GATEWAYS) {
    const pk = `pk_test_${randomToken(8)}`;
    await db.gatewayConnection.create({
      data: {
        merchantId: merchant.id, provider, status: "CONNECTED", sandbox: true,
        encryptedCredentials: encrypt(JSON.stringify({ publishableKey: pk, secretKey: `sk_test_${randomToken(16)}`, mock: true })),
        credentialHint: pk.slice(-4), lastCheckedAt: new Date(),
      },
    });
  }

  // Routing rules
  await db.routingRule.createMany({
    data: [
      { merchantId: merchant.id, name: "مدى ← الأقل عمولة", priority: 10, strategy: "LOWEST_FEE", conditions: { methods: ["MADA"] }, fallbacks: ["MOYASAR", "TAP"] },
      { merchantId: merchant.id, name: "المبالغ الكبيرة ← الأعلى نجاحاً", priority: 20, strategy: "HIGHEST_SUCCESS", conditions: { minAmount: 200000 }, fallbacks: ["TAP", "HYPERPAY"] },
      { merchantId: merchant.id, name: "البطاقات الائتمانية ← الأقل عمولة", priority: 30, strategy: "LOWEST_FEE", conditions: { methods: ["VISA", "MASTERCARD", "APPLE_PAY"] }, fallbacks: ["MOYASAR", "HYPERPAY"] },
    ],
  });

  // Transactions
  const payments: Prisma.PaymentCreateManyInput[] = [];
  const attempts: Prisma.PaymentAttemptCreateManyInput[] = [];
  const refunds: Prisma.RefundCreateManyInput[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let d = DAYS - 1; d >= 0; d--) {
    const day = new Date(today.getTime() - d * 86_400_000);
    const dow = day.getDay(); // 4 Thu, 5 Fri
    const dom = day.getDate();
    const growth = 1 + (DAYS - d) / DAYS * 0.45; // business grows ~45% over the quarter
    const weekly = dow === 4 || dow === 5 ? 1.3 : dow === 6 ? 1.1 : 1;
    const payday = dom >= 26 && dom <= 28 ? 1.6 : 1; // Saudi salary day (27th)
    const count = Math.round((90 + rand() * 30) * growth * weekly * payday);

    for (let i = 0; i < count; i++) {
      // Evening-heavy time of day
      const hour = pick<number>([[9, 1], [11, 2], [13, 3], [16, 3], [19, 5], [21, 6], [23, 3], [1, 1]]);
      const createdAt = new Date(day.getTime() + (hour + rand()) * 3_600_000);
      if (createdAt > new Date()) continue;

      const method = pick<PaymentMethod>([["MADA", 55], ["APPLE_PAY", 17], ["VISA", 18], ["MASTERCARD", 10]]);
      const amount = amountHalalas();
      const paymentId = randomUUID();

      // Mirror the seeded rules
      let order: GatewayProvider[];
      let reason: string;
      if (amount >= 200000) {
        order = [...GATEWAYS].sort((a, b) => MOCK_SUCCESS_RATE[b] - MOCK_SUCCESS_RATE[a]);
        reason = `قاعدة «المبالغ الكبيرة»: الأعلى نسبة نجاح ← ${gatewayLabel[order[0]].ar}`;
      } else {
        order = cheapest(method, amount);
        reason = `${method === "MADA" ? "قاعدة «مدى»" : "قاعدة «البطاقات»"}: الأقل عمولة ← ${gatewayLabel[order[0]].ar}`;
      }
      order = order.slice(0, 3);

      let final: GatewayProvider = order[0];
      let ok = false;
      let lastErr: (typeof ERRORS)[number] | null = null;
      let seq = 0;
      for (const g of order) {
        seq++;
        final = g;
        const success = rand() < MOCK_SUCCESS_RATE[g];
        const err = success ? null : ERRORS[Math.floor(rand() * ERRORS.length)];
        attempts.push({
          id: randomUUID(), paymentId, gateway: g, sequence: seq,
          status: success ? "SUCCEEDED" : "FAILED",
          gatewayPaymentId: `${g.toLowerCase()}_${randomToken(9)}`,
          fee: success ? feeFor(g, method, amount) : 0,
          latencyMs: Math.round(250 + rand() * 900),
          errorCode: err?.[0], errorMessage: err?.[1],
          createdAt: new Date(createdAt.getTime() + seq * 1500),
        });
        if (success) { ok = true; break; }
        lastErr = err;
        // Issuer declines are not retried on another gateway — only technical failures fail over
        if (err && ["insufficient_funds", "expired_card"].includes(err[0])) break;
      }
      if (seq > 1 && ok) reason += ` — تحويل تلقائي إلى ${gatewayLabel[final].ar} بعد فشل ${gatewayLabel[order[0]].ar}`;

      let status: Prisma.PaymentCreateManyInput["status"] = ok ? "SUCCEEDED" : "FAILED";
      let refundedAmount = 0;
      if (ok && rand() < 0.025) {
        const full = rand() < 0.7;
        refundedAmount = full ? amount : Math.round(amount * (0.2 + rand() * 0.5));
        status = full ? "REFUNDED" : "PARTIALLY_REFUNDED";
        refunds.push({
          id: randomUUID(), paymentId, amount: refundedAmount, reason: "طلب العميل",
          gatewayRefundId: `rf_${randomToken(8)}`, createdAt: new Date(createdAt.getTime() + 2 * 86_400_000),
        });
      }

      payments.push({
        id: paymentId, merchantId: merchant.id, amount, currency: "SAR", method, status,
        gateway: final, gatewayPaymentId: attempts[attempts.length - 1].gatewayPaymentId,
        fee: ok ? feeFor(final, method, amount) : 0, refundedAmount,
        routingReason: reason, reference: `ORD-${100000 + payments.length}`,
        description: "طلب من المتجر الإلكتروني",
        customerEmail: `customer${Math.floor(rand() * 5000)}@example.com`,
        failureCode: ok ? null : lastErr?.[0], failureMessage: ok ? null : lastErr?.[1],
        idempotencyKey: randomUUID(), livemode: true, createdAt, updatedAt: createdAt,
      });
    }
  }

  const chunk = 2000;
  for (let i = 0; i < payments.length; i += chunk) await db.payment.createMany({ data: payments.slice(i, i + chunk) });
  for (let i = 0; i < attempts.length; i += chunk) await db.paymentAttempt.createMany({ data: attempts.slice(i, i + chunk) });
  if (refunds.length) await db.refund.createMany({ data: refunds });

  // Weekly settlements per gateway (net of fees and refunds)
  const settlements: Prisma.SettlementCreateManyInput[] = [];
  for (let w = Math.ceil(DAYS / 7); w >= 1; w--) {
    const periodStart = new Date(today.getTime() - w * 7 * 86_400_000);
    const periodEnd = new Date(periodStart.getTime() + 7 * 86_400_000);
    for (const g of GATEWAYS) {
      const ps = payments.filter((p) => p.gateway === g && p.status !== "FAILED" && p.createdAt! >= periodStart && p.createdAt! < periodEnd);
      if (!ps.length) continue;
      const gross = ps.reduce((a, p) => a + p.amount - (p.refundedAmount ?? 0), 0);
      const fees = ps.reduce((a, p) => a + (p.fee ?? 0), 0);
      const settled = w > 1;
      settlements.push({
        merchantId: merchant.id, gateway: g, periodStart, periodEnd, gross, fees, net: gross - fees, count: ps.length,
        status: settled ? "SETTLED" : "PENDING", settledAt: settled ? new Date(periodEnd.getTime() + 2 * 86_400_000) : null,
      });
    }
  }
  await db.settlement.createMany({ data: settlements });

  // Merchant API key (shown once)
  const secret = `dk_test_${randomToken(24)}`;
  await db.apiKey.create({ data: { merchantId: merchant.id, name: "متجر سلة — تجريبي", mode: "TEST", prefix: secret.slice(0, 14), hash: sha256(secret) } });

  await db.webhookEndpoint.create({
    data: {
      merchantId: merchant.id, url: "https://nakhla.example.sa/webhooks/daflow",
      encryptedSecret: encrypt(`whsec_${randomToken(24)}`), events: ["payment.succeeded", "payment.failed", "refund.created"],
    },
  });

  await db.auditLog.createMany({
    data: [
      { merchantId: merchant.id, userId: user.id, action: "gateway.connected", target: "MOYASAR", createdAt: new Date(today.getTime() - 89 * 86_400_000) },
      { merchantId: merchant.id, userId: user.id, action: "routing_rule.created", target: "مدى ← الأقل عمولة", createdAt: new Date(today.getTime() - 88 * 86_400_000) },
      { merchantId: merchant.id, userId: user.id, action: "api_key.created", target: secret.slice(0, 14), createdAt: new Date(today.getTime() - 88 * 86_400_000) },
    ],
  });

  await db.lead.deleteMany({ where: { email: { endsWith: "@example.com" } } });
  await db.lead.create({ data: { name: "خالد", email: "khaled@example.com", company: "متجر عطور", monthlyVolume: "100k-500k", message: "نرغب بعرض تجريبي" } });

  const ok = payments.filter((p) => p.status !== "FAILED");
  console.log(`✅ ${payments.length.toLocaleString()} payments, ${attempts.length.toLocaleString()} attempts, ${settlements.length} settlements`);
  console.log(`   Volume: ${(ok.reduce((a, p) => a + p.amount, 0) / 100).toLocaleString("en")} SAR — success ${(100 * ok.length / payments.length).toFixed(1)}%`);
  console.log(`\n   Login:   ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
  console.log(`   API key: ${secret}  (shown once)\n`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => db.$disconnect());
