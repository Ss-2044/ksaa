const nf = (locale: string) => (locale === "ar" ? "ar-SA-u-nu-latn" : "en-US");

export function fmtMoney(halalas: number, locale: string, compact = false, wholeOnly = false) {
  return new Intl.NumberFormat(nf(locale), {
    style: "currency", currency: "SAR",
    notation: compact ? "compact" : "standard",
    maximumFractionDigits: compact ? 1 : wholeOnly ? 0 : 2,
    minimumFractionDigits: compact || wholeOnly ? 0 : 2,
  }).format(halalas / 100);
}

export const fmtNumber = (n: number, locale: string, compact = false) =>
  new Intl.NumberFormat(nf(locale), { notation: compact ? "compact" : "standard", maximumFractionDigits: 1 }).format(n);

export const fmtPercent = (ratio: number, locale: string, digits = 1) =>
  new Intl.NumberFormat(nf(locale), { style: "percent", minimumFractionDigits: digits, maximumFractionDigits: digits }).format(ratio);

export function fmtDate(d: Date | string, locale: string, withTime = true) {
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-SA-u-nu-latn-ca-gregory" : "en-GB", {
    timeZone: "Asia/Riyadh", year: "numeric", month: "short", day: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  }).format(new Date(d));
}

export const bps = (b: number, locale: string) => fmtPercent(b / 10_000, locale, 2);
