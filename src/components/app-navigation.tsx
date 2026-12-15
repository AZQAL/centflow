"use client";

import {
  ArrowDownToLine,
  House,
  PiggyBank,
  ReceiptText,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navigationItems: {
  href: string;
  label: string;
  icon: LucideIcon;
}[] = [
  { href: "/transactions", label: "Transaksi", icon: ReceiptText },
  { href: "/", label: "Home", icon: House },
  { href: "/tabungan", label: "Tabungan", icon: PiggyBank },
  { href: "/download", label: "Download CSV", icon: ArrowDownToLine },
  { href: "/profile", label: "Profil", icon: UserRound },
];

export function AppNavigation() {
  const pathname = usePathname();

  if (pathname === "/login") {
    return null;
  }

  return (
    <>
      <aside className="hidden min-h-screen w-64 shrink-0 flex-col bg-[var(--forest)] px-6 py-8 text-white md:flex">
        <Link href="/" className="mb-12 inline-flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-2xl bg-[var(--gold)] text-[var(--forest)]">
            <span className="font-display text-xl font-bold">C</span>
          </span>
          <span className="font-display text-2xl font-semibold">CentFlow</span>
        </Link>
        <nav aria-label="Navigasi utama" className="flex flex-col gap-2">
          {navigationItems.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-12 items-center gap-3 rounded-2xl px-4 text-sm font-medium transition-colors ${
                  active
                    ? "bg-white/12 text-[var(--gold)]"
                    : "text-white/75 hover:bg-white/8 hover:text-white"
                }`}
              >
                <Icon aria-hidden="true" size={19} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <p className="mt-auto text-xs leading-relaxed text-white/55">
          Catatan keuangan pribadi
          <br />
          sederhana dan terarah.
        </p>
      </aside>

      <nav
        aria-label="Navigasi utama"
        className="mobile-nav fixed inset-x-0 bottom-0 z-10 grid grid-cols-5 border-t border-black/5 bg-[var(--paper)] px-1 pt-2 shadow-[0_-8px_24px_rgba(18,57,43,0.06)] md:hidden"
      >
        {navigationItems.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-14 flex-col items-center justify-start gap-1 text-center text-[10px] font-medium leading-tight ${
                active ? "text-[var(--forest)]" : "text-[var(--muted)]"
              }`}
            >
              <span
                className={`grid size-9 place-items-center rounded-full transition-transform ${
                  active
                    ? "-translate-y-1 bg-[var(--gold)] text-[var(--forest)] shadow-md"
                    : ""
                }`}
              >
                <Icon aria-hidden="true" size={19} />
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
