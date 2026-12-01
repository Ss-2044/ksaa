export const RANGES = ["7d", "30d", "90d"] as const;
export type Range = (typeof RANGES)[number];

export function parseRange(v: unknown): Range {
  return RANGES.includes(v as Range) ? (v as Range) : "30d";
}

export function rangeBounds(range: Range, now = new Date()) {
  const days = Number.parseInt(range);
  const to = now;
  const from = new Date(now.getTime() - days * 86_400_000);
  const prevFrom = new Date(from.getTime() - days * 86_400_000);
  return { days, from, to, prevFrom };
}

/** Start of a trailing window of `days` days, relative to request time. */
export const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000);
