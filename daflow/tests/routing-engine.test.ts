import { describe, expect, it } from "vitest";
import { decide, explain, NoGatewayError, smoothedRate, type DecideInput, type RuleInput } from "@/lib/routing/engine";
import { DEFAULT_FEES } from "@/lib/gateways-meta";

const ALL = ["MOYASAR", "HYPERPAY", "TAP", "GEIDEA"] as const;
const base = (over: Partial<DecideInput> = {}): DecideInput => ({
  amount: 20000, method: "MADA", currency: "SAR", rules: [], connected: [...ALL], fees: DEFAULT_FEES, stats: {}, ...over,
});
const rule = (r: Partial<RuleInput>): RuleInput => ({
  id: r.name ?? "r", name: "r", priority: 10, enabled: true, conditions: {}, strategy: "LOWEST_FEE", gateway: null, fallbacks: [], ...r,
});

describe("routing engine", () => {
  it("throws when no gateway is connected", () => {
    expect(() => decide(base({ connected: [] }))).toThrow(NoGatewayError);
  });

  it("defaults to the cheapest gateway for this exact payment, others as failover", () => {
    const d = decide(base());
    // 200 SAR mada: Geidea 0.80% = 1.60, HyperPay 0.85%+0.50 = 2.20, Moyasar/Tap 1% = 2.00
    expect(d.order).toEqual(["GEIDEA", "MOYASAR", "TAP", "HYPERPAY"]);
    expect(d.ruleId).toBeNull();
    expect(d.strategy).toBe("LOWEST_FEE");
    expect(d.candidates[0]).toMatchObject({ gateway: "GEIDEA", fee: 160 });
  });

  it("applies fee caps (large mada payment)", () => {
    // 5,000 SAR mada: Moyasar capped at 10 SAR, Geidea 0.8% = 40 → capped at 15 SAR
    const d = decide(base({ amount: 500000 }));
    expect(d.order[0]).toBe("MOYASAR");
    expect(d.candidates.find((c) => c.gateway === "MOYASAR")?.fee).toBe(1000);
  });

  it("uses the first matching enabled rule by priority", () => {
    const rules = [
      rule({ id: "disabled", priority: 1, enabled: false, strategy: "FIXED", gateway: "TAP" }),
      rule({ id: "cards", priority: 5, conditions: { methods: ["VISA"] }, strategy: "FIXED", gateway: "MOYASAR" }),
      rule({ id: "mada", priority: 20, conditions: { methods: ["MADA"] }, strategy: "FIXED", gateway: "HYPERPAY" }),
    ];
    expect(decide(base({ rules })).ruleId).toBe("mada");
    expect(decide(base({ rules, method: "VISA" })).order[0]).toBe("MOYASAR");
  });

  it("matches amount ranges in halalas", () => {
    const rules = [rule({ id: "big", conditions: { minAmount: 200000 }, strategy: "FIXED", gateway: "TAP" })];
    expect(decide(base({ rules, amount: 199999 })).ruleId).toBeNull();
    expect(decide(base({ rules, amount: 200000 })).ruleId).toBe("big");
  });

  it("HIGHEST_SUCCESS ranks by smoothed success rate", () => {
    const rules = [rule({ strategy: "HIGHEST_SUCCESS" })];
    const d = decide(base({
      rules,
      stats: { TAP: { attempts: 500, succeeded: 490 }, GEIDEA: { attempts: 500, succeeded: 400 }, MOYASAR: { attempts: 2, succeeded: 2 } },
    }));
    expect(d.order[0]).toBe("TAP"); // 98% with lots of data beats a 2/2 lucky streak
    expect(smoothedRate({ attempts: 2, succeeded: 2 })).toBeLessThan(0.92);
  });

  it("FIXED gateway that isn't connected is skipped in favour of its fallback", () => {
    const rules = [rule({ strategy: "FIXED", gateway: "TAP", fallbacks: ["HYPERPAY", "MOYASAR"] })];
    const d = decide(base({ rules, connected: ["HYPERPAY", "MOYASAR", "GEIDEA"] }));
    expect(d.skipped).toBe("TAP");
    expect(d.order).toEqual(["HYPERPAY", "MOYASAR"]);
  });

  it("explicit fallbacks keep their order, drop disconnected gateways and the primary", () => {
    const rules = [rule({ strategy: "FIXED", gateway: "GEIDEA", fallbacks: ["GEIDEA", "TAP", "HYPERPAY"] })];
    const d = decide(base({ rules, connected: ["GEIDEA", "HYPERPAY", "MOYASAR"] }));
    expect(d.order).toEqual(["GEIDEA", "HYPERPAY"]);
  });

  it("without explicit fallbacks, the rest are tried by strategy rank", () => {
    const d = decide(base({ rules: [rule({ strategy: "FIXED", gateway: "HYPERPAY" })] }));
    expect(d.order[0]).toBe("HYPERPAY");
    expect(d.order.slice(1)).toEqual(["GEIDEA", "MOYASAR", "TAP"]);
  });

  it("is deterministic and explains itself", () => {
    expect(decide(base())).toEqual(decide(base()));
    expect(explain(decide(base()))).toMatch(/lowest fee — geidea 1\.60 SAR vs/);
  });
});
