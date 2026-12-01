"use client";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { ThemeToggle } from "@/components/theme-toggle";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { buttonClass } from "@/components/ui/button";

export function MobileNav({ links, login, start, menu }: { links: { href: string; label: string }[]; login: string; start: string; menu: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="ms-auto lg:hidden">
      <button
        type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={menu}
        className="inline-flex size-9 items-center justify-center rounded-lg border bg-card"
      >
        {open ? <X className="size-4" /> : <Menu className="size-4" />}
      </button>
      {open && (
        <div className="absolute inset-x-0 top-16 border-b bg-background px-5 pb-6 shadow-lg">
          <nav className="flex flex-col py-2">
            {links.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="border-b py-3 text-base">
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 flex items-center gap-2">
            <LocaleSwitcher />
            <ThemeToggle />
            <Link href="/login" className={buttonClass({ variant: "outline", size: "sm", className: "ms-auto" })}>{login}</Link>
            <Link href="/signup" className={buttonClass({ size: "sm" })}>{start}</Link>
          </div>
        </div>
      )}
    </div>
  );
}
