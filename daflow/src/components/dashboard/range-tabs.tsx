import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { RANGES, type Range } from "@/lib/dashboard/range";
import { cn } from "@/lib/utils";

export async function RangeTabs({ current, path }: { current: Range; path: string }) {
  const t = await getTranslations("dash.ranges");
  return (
    <div className="inline-flex rounded-xl border bg-card p-1 text-sm">
      {RANGES.map((r) => (
        <Link
          key={r}
          href={{ pathname: path, query: { range: r } }}
          className={cn("rounded-lg px-3 py-1.5 transition", r === current ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}
        >
          {t(r)}
        </Link>
      ))}
    </div>
  );
}
