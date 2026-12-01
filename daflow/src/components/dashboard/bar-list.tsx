/** Horizontal bar list with direct labels — identity is never color-alone. */
export function BarList({ rows, showShare = true }: { rows: { key: string; label: string; value: string; share: number; color?: string; sub?: string }[]; showShare?: boolean }) {
  const max = Math.max(...rows.map((r) => r.share), 0.0001);
  return (
    <ul className="space-y-4">
      {rows.map((r) => (
        <li key={r.key}>
          <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
            <span className="flex items-center gap-2 font-medium">
              <span className="size-2.5 rounded-full" style={{ background: r.color ?? "var(--primary)" }} />
              {r.label}
            </span>
            <span className="tabular-nums text-muted-foreground" dir="ltr">
              {r.value}{showShare && ` · ${(r.share * 100).toFixed(1)}%`}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full" style={{ width: `${(r.share / max) * 100}%`, background: r.color ?? "var(--primary)" }} />
          </div>
          {r.sub && <p className="mt-1 text-xs text-muted-foreground">{r.sub}</p>}
        </li>
      ))}
    </ul>
  );
}
