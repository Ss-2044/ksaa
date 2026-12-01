import { cn } from "@/lib/utils";

export const inputClass =
  "w-full rounded-xl border bg-background px-3.5 py-2.5 text-sm outline-none transition placeholder:text-muted-foreground/60 focus:border-primary focus:ring-4 focus:ring-primary/10 aria-[invalid=true]:border-danger disabled:opacity-60";

export function Field({ label, hint, error, optional, children, className }: {
  label: string; hint?: string; error?: string; optional?: string; children: React.ReactNode; className?: string;
}) {
  return (
    <label className={cn("block text-sm font-medium", className)}>
      <span className="mb-1.5 block">
        {label} {optional && <span className="font-normal text-muted-foreground">({optional})</span>}
      </span>
      {children}
      {hint && !error && <span className="mt-1 block text-xs font-normal text-muted-foreground">{hint}</span>}
      {error && <span className="mt-1 block text-xs font-normal text-danger">{error}</span>}
    </label>
  );
}

export function Alert({ children, tone = "danger" }: { children: React.ReactNode; tone?: "danger" | "success" | "warning" | "info" }) {
  const tones = {
    danger: "bg-danger/10 text-danger",
    success: "bg-success/10 text-success",
    warning: "bg-warning/10 text-warning",
    info: "bg-primary/10 text-primary",
  };
  return <p role={tone === "danger" ? "alert" : "status"} className={cn("rounded-xl px-4 py-3 text-sm", tones[tone])}>{children}</p>;
}
