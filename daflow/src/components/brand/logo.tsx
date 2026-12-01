import { siteConfig, type Locale } from "@/config/site";
import { cn } from "@/lib/utils";

/** The flow mark: an open "D" whose inner wave represents money in motion. */
export function LogoMark({ className, mono = false }: { className?: string; mono?: boolean }) {
  const id = "daflow-mark-gradient";
  const stroke = mono ? "currentColor" : `url(#${id})`;
  return (
    <svg viewBox="0 0 120 120" fill="none" className={cn("size-8 shrink-0", className)} aria-hidden="true">
      {!mono && (
        <defs>
          <linearGradient id={id} x1="20" y1="100" x2="100" y2="20" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor={siteConfig.brand.from} />
            <stop offset="1" stopColor={siteConfig.brand.to} />
          </linearGradient>
        </defs>
      )}
      <path d="M34 92 V28 H58 a32 32 0 0 1 0 64 H50" stroke={stroke} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M46 62 c5 -8 10 -8 15 0 s10 8 15 0" stroke={stroke} strokeWidth="7" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ locale, className }: { locale: Locale; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="text-xl font-semibold tracking-tight">{siteConfig.name[locale]}</span>
    </span>
  );
}
