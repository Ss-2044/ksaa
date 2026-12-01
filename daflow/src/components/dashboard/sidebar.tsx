"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeftRight, ChartColumn, CodeXml, Landmark, LayoutDashboard, Menu, Percent, Route, Settings, X } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { LogoMark } from "@/components/brand/logo";
import { cn } from "@/lib/utils";

const items = [
  { href: "/dashboard", key: "overview", icon: LayoutDashboard },
  { href: "/dashboard/payments", key: "payments", icon: ArrowLeftRight },
  { href: "/dashboard/gateways", key: "gateways", icon: Landmark },
  { href: "/dashboard/routing", key: "routing", icon: Route },
  { href: "/dashboard/fees", key: "fees", icon: Percent },
  { href: "/dashboard/developers", key: "developers", icon: CodeXml },
  { href: "/dashboard/settings", key: "settings", icon: Settings },
] as const;

export function Sidebar({ brand, merchant }: { brand: string; merchant: string }) {
  const t = useTranslations("dash.nav");
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const nav = (
    <nav className="flex flex-col gap-1">
      {items.map(({ href, key, icon: Icon }) => {
        const active = href === "/dashboard" ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={() => setOpen(false)}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition",
              active ? "bg-primary/10 font-medium text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Icon className="size-[18px]" />
            {t(key)}
          </Link>
        );
      })}
    </nav>
  );

  const header = (
    <div className="mb-6 flex items-center gap-2.5 px-2">
      <LogoMark className="size-8" />
      <div className="min-w-0">
        <p className="font-semibold leading-tight">{brand}</p>
        <p className="truncate text-xs text-muted-foreground">{merchant}</p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-e bg-card p-4 lg:flex">
        {header}
        {nav}
        <div className="mt-auto rounded-xl bg-muted p-3 text-xs text-muted-foreground">
          <ChartColumn className="mb-1 size-4 text-primary" />
          {t("sandbox")}
        </div>
      </aside>
      <button
        type="button" onClick={() => setOpen(true)} aria-label="menu"
        className="fixed bottom-5 end-5 z-40 grid size-12 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg lg:hidden"
      >
        <Menu className="size-5" />
      </button>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal>
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 start-0 w-72 bg-card p-4 shadow-xl">
            <button type="button" onClick={() => setOpen(false)} className="absolute end-3 top-3 p-2" aria-label="close"><X className="size-4" /></button>
            {header}
            {nav}
          </div>
        </div>
      )}
    </>
  );
}
