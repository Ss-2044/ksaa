import { cn } from "@/lib/utils";

/** Simple, dependency-free code block (always LTR). */
export function CodeBlock({ title, code, className }: { title?: string; code: string; className?: string }) {
  return (
    <div dir="ltr" className={cn("overflow-hidden rounded-2xl border border-slate-800 bg-[#0b1220] text-left shadow-lg", className)}>
      {title && (
        <div className="flex items-center gap-2 border-b border-slate-800 px-4 py-2.5">
          <span className="size-2.5 rounded-full bg-slate-700" />
          <span className="size-2.5 rounded-full bg-slate-700" />
          <span className="size-2.5 rounded-full bg-slate-700" />
          <span className="ms-2 font-mono text-xs text-slate-400">{title}</span>
        </div>
      )}
      <pre className="overflow-x-auto p-5 text-[13px] leading-relaxed text-slate-200"><code>{code}</code></pre>
    </div>
  );
}
