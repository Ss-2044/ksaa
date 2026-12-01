"use client";
import { Area, AreaChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type Point = { day: string; volume: number; successRate: number };

const nf = (locale: string) => (locale === "ar" ? "ar-SA-u-nu-latn" : "en-US");
const dayLabel = (d: string, locale: string) =>
  new Intl.DateTimeFormat(locale === "ar" ? "ar-SA-u-nu-latn-ca-gregory" : "en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(d));

const axis = { stroke: "var(--muted-foreground)", fontSize: 11, tickLine: false, axisLine: false } as const;

function ChartTooltip({ active, payload, label, locale, format }: { active?: boolean; payload?: { value: number }[]; label?: string; locale: string; format: (v: number) => string }) {
  if (!active || !payload?.length || !label) return null;
  return (
    <div className="rounded-xl border bg-card px-3 py-2 text-xs shadow-lg">
      <p className="text-muted-foreground">{dayLabel(label, locale)}</p>
      <p className="mt-0.5 text-sm font-semibold tabular-nums">{format(payload[0].value)}</p>
    </div>
  );
}

/** Time runs left→right in both languages (standard for financial charts). */
export function VolumeChart({ data, locale }: { data: Point[]; locale: string }) {
  const money = (v: number) => new Intl.NumberFormat(nf(locale), { style: "currency", currency: "SAR", maximumFractionDigits: 0 }).format(v);
  return (
    <div dir="ltr" className="h-64 w-full">
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="vol" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.25} />
              <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
          <XAxis dataKey="day" {...axis} tickFormatter={(d) => dayLabel(d, locale)} minTickGap={32} />
          <YAxis {...axis} width={56} tickFormatter={(v) => new Intl.NumberFormat(nf(locale), { notation: "compact" }).format(v)} />
          <Tooltip content={<ChartTooltip locale={locale} format={money} />} cursor={{ stroke: "var(--muted-foreground)", strokeDasharray: "3 3" }} />
          <Area animationDuration={500} type="monotone" dataKey="volume" stroke="var(--primary)" strokeWidth={2} fill="url(#vol)" activeDot={{ r: 5, strokeWidth: 2, stroke: "var(--card)" }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SuccessChart({ data, locale }: { data: Point[]; locale: string }) {
  const pct = (v: number) => new Intl.NumberFormat(nf(locale), { style: "percent", maximumFractionDigits: 1 }).format(v);
  const min = Math.min(...data.map((d) => d.successRate), 1);
  return (
    <div dir="ltr" className="h-64 w-full">
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
          <XAxis dataKey="day" {...axis} tickFormatter={(d) => dayLabel(d, locale)} minTickGap={32} />
          <YAxis {...axis} width={48} domain={[Math.max(0, Math.floor(min * 20) / 20), 1]} tickFormatter={(v) => pct(v)} />
          <Tooltip content={<ChartTooltip locale={locale} format={pct} />} cursor={{ stroke: "var(--muted-foreground)", strokeDasharray: "3 3" }} />
          <Line animationDuration={500} type="monotone" dataKey="successRate" stroke="var(--accent)" strokeWidth={2} dot={false} activeDot={{ r: 5, strokeWidth: 2, stroke: "var(--card)" }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
