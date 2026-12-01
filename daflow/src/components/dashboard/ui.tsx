import type { PaymentStatus } from "@prisma/client";
import { cn } from "@/lib/utils";

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ title, actions, className, children }: { title?: React.ReactNode; actions?: React.ReactNode; className?: string; children: React.ReactNode }) {
  return (
    <section className={cn("rounded-2xl border bg-card", className)}>
      {(title || actions) && (
        <header className="flex items-center justify-between gap-4 border-b px-5 py-4">
          <h2 className="text-sm font-semibold">{title}</h2>
          {actions}
        </header>
      )}
      {children}
    </section>
  );
}

export function Kpi({ label, value, hint, delta, tone }: { label: string; value: string; hint?: React.ReactNode; delta?: { text: string; good: boolean } | null; tone?: "brand" }) {
  return (
    <div className={cn("rounded-2xl border bg-card p-5", tone === "brand" && "brand-gradient border-transparent text-white")}>
      <p className={cn("text-sm", tone === "brand" ? "text-white/80" : "text-muted-foreground")}>{label}</p>
      <p className="mt-2 truncate text-xl font-semibold tracking-tight tabular-nums 2xl:text-2xl" title={value}>{value}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
        {delta && (
          <span className={cn("rounded-md px-1.5 py-0.5 font-medium tabular-nums", tone === "brand" ? "bg-white/15" : delta.good ? "bg-success/10 text-success" : "bg-danger/10 text-danger")} dir="ltr">
            {delta.text}
          </span>
        )}
        {hint && <span className={tone === "brand" ? "text-white/80" : "text-muted-foreground"}>{hint}</span>}
      </div>
    </div>
  );
}

const statusTone: Record<PaymentStatus, string> = {
  SUCCEEDED: "bg-success/10 text-success",
  FAILED: "bg-danger/10 text-danger",
  PENDING: "bg-warning/10 text-warning",
  REFUNDED: "bg-muted text-muted-foreground",
  PARTIALLY_REFUNDED: "bg-muted text-muted-foreground",
};
const statusDot: Record<PaymentStatus, string> = {
  SUCCEEDED: "bg-success", FAILED: "bg-danger", PENDING: "bg-warning", REFUNDED: "bg-muted-foreground", PARTIALLY_REFUNDED: "bg-muted-foreground",
};

export function StatusBadge({ status, label }: { status: PaymentStatus; label: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium", statusTone[status])}>
      <span className={cn("size-1.5 rounded-full", statusDot[status])} />
      {label}
    </span>
  );
}

export function Badge({ children, tone = "muted" }: { children: React.ReactNode; tone?: "muted" | "success" | "danger" | "warning" | "primary" }) {
  const tones = { muted: "bg-muted text-muted-foreground", success: "bg-success/10 text-success", danger: "bg-danger/10 text-danger", warning: "bg-warning/10 text-warning", primary: "bg-primary/10 text-primary" };
  return <span className={cn("inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium", tones[tone])}>{children}</span>;
}

export function EmptyState({ icon, title, body, children }: { icon?: React.ReactNode; title: string; body?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
      {icon && <div className="grid size-12 place-items-center rounded-2xl bg-muted text-muted-foreground">{icon}</div>}
      <p className="font-medium">{title}</p>
      {body && <p className="max-w-sm text-sm text-muted-foreground">{body}</p>}
      {children && <div className="mt-2 flex gap-2">{children}</div>}
    </div>
  );
}

export const thClass = "px-4 py-3 text-start text-xs font-medium text-muted-foreground whitespace-nowrap";
export const tdClass = "px-4 py-3 whitespace-nowrap";

export const GATEWAY_COLOR = { MOYASAR: "var(--series-1)", HYPERPAY: "var(--series-2)", TAP: "var(--series-3)", GEIDEA: "var(--series-4)" } as const;
