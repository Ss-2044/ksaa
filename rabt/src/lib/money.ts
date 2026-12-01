/** All amounts are integers in halalas (1 SAR = 100 halalas). */
export const toHalalas = (sar: number) => Math.round(sar * 100);
export const toSar = (halalas: number) => halalas / 100;

export function formatSar(halalas: number, locale: string = "ar", opts: Intl.NumberFormatOptions = {}) {
  return new Intl.NumberFormat(locale === "ar" ? "ar-SA-u-nu-latn" : "en-SA", {
    style: "currency",
    currency: "SAR",
    maximumFractionDigits: 2,
    ...opts,
  }).format(halalas / 100);
}

export interface FeeRule {
  percentBps: number;
  fixedFee: number;
  capFee?: number | null;
}

/** Fee in halalas for an amount, given a fee rule. */
export function calcFee(amount: number, rule: FeeRule): number {
  const fee = Math.round((amount * rule.percentBps) / 10_000) + rule.fixedFee;
  return rule.capFee != null ? Math.min(fee, rule.capFee) : fee;
}
