import { Store } from "lucide-react";
import { LogoMark } from "@/components/brand/logo";
import { gatewayLabel, GATEWAYS } from "@/lib/gateways-meta";
import type { Locale } from "@/config/site";
import { cn } from "@/lib/utils";

const FEES = ["1.00%", "0.85%", "1.00%", "0.80%"];
const CHOSEN = 3; // index into GATEWAYS (Geidea — cheapest for this mada payment)
const Y = [12.5, 37.5, 62.5, 87.5];

/** Hero illustration: store → routing engine → gateways, with the chosen path animated. */
export function FlowDiagram({ locale, labels }: { locale: Locale; labels: { store: string; engine: string; chosen: string } }) {
  return (
    <div className="relative rounded-3xl border bg-card/80 p-5 shadow-xl shadow-primary/5 backdrop-blur sm:p-8">
      <div className="mb-6 flex items-center justify-between text-xs text-muted-foreground" dir="ltr">
        <span className="font-mono">POST /v1/payments · 249.00 SAR · mada</span>
        <span className="inline-flex items-center gap-1.5"><span className="size-2 animate-pulse rounded-full bg-success" />live</span>
      </div>
      <div className="grid grid-cols-[auto_1fr_auto_1.3fr_auto] items-center">
        <Node icon={<Store className="size-5" />} label={labels.store} />
        <svg viewBox="0 0 100 10" preserveAspectRatio="none" className="h-3 w-full rtl:-scale-x-100" aria-hidden>
          <line x1="0" y1="5" x2="100" y2="5" className="flow-line flow-active" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className="flex flex-col items-center gap-2">
          <div className="brand-gradient grid size-16 place-items-center rounded-2xl text-white shadow-lg shadow-primary/30">
            <LogoMark mono className="size-10" />
          </div>
          <span className="text-xs font-medium">{labels.engine}</span>
        </div>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-56 w-full rtl:-scale-x-100" aria-hidden>
          {Y.map((y, i) => (
            <path
              key={y}
              d={`M0 50 C 50 50, 50 ${y}, 100 ${y}`}
              fill="none"
              vectorEffect="non-scaling-stroke"
              className={cn("flow-line", i === CHOSEN && "flow-active")}
            />
          ))}
        </svg>
        <ul className="flex h-56 flex-col justify-around">
          {GATEWAYS.map((g, i) => (
            <li
              key={g}
              className={cn(
                "flex items-center justify-between gap-3 rounded-xl border px-3 py-2 text-sm transition",
                i === CHOSEN ? "border-primary/40 bg-primary/5 ring-2 ring-primary/15" : "bg-card text-muted-foreground",
              )}
            >
              <span className="font-medium">{gatewayLabel[g][locale]}</span>
              <span className="font-mono text-xs" dir="ltr">{FEES[i]}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-5 text-center text-xs text-muted-foreground">
        ✓ {gatewayLabel[GATEWAYS[CHOSEN]][locale]} — {labels.chosen}
      </p>
    </div>
  );
}

function Node({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="grid size-12 place-items-center rounded-2xl border bg-muted text-foreground">{icon}</div>
      <span className="text-xs font-medium">{label}</span>
    </div>
  );
}
