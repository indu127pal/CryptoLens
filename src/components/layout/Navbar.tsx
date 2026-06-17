"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { useAppSelector } from "@/lib/hooks";
import { useState } from "react";
import { Ticker } from "@/components/ui/Ticker";

const NAV = [
  { label: "Dashboard", href: "/", icon: "⬡" },
  { label: "Market", href: "/market", icon: "◈" },
  { label: "Portfolio", href: "/portfolio", icon: "◉" },
  { label: "Wallet", href: "/wallet", icon: "◎" },
];

export function Navbar() {
  const pathname = usePathname();
  const status = useAppSelector(s => s.market.status);
  const lastUpdated = useAppSelector(s => s.market.lastUpdated);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-surface-border bg-surface/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 flex-shrink-0">
            <div className="w-8 h-8 rounded-xl bg-gradient-brand flex items-center justify-center text-black font-bold text-sm logo-ring">
              ₿
            </div>
            <span className="font-bold text-base tracking-tight">
              <span className="text-brand">Crypto</span>
              <span className="text-white">Lens</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-0.5 bg-surface-elevated rounded-xl p-1 border border-surface-border">
            {NAV.map(n => (
              <Link
                key={n.href}
                href={n.href}
                className={clsx(
                  "px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-150",
                  pathname === n.href
                    ? "bg-brand/15 text-brand shadow-sm"
                    : "text-gray-500 hover:text-gray-200 hover:bg-surface-hover"
                )}
              >
                {n.label}
              </Link>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {/* Live indicator */}
            <div className="hidden sm:flex items-center gap-2 text-xs text-gray-500 bg-surface-elevated border border-surface-border rounded-lg px-3 py-1.5">
              <span className={clsx("w-1.5 h-1.5 rounded-full flex-shrink-0",
                status === "loading" ? "bg-yellow-400 animate-pulse" : "bg-brand animate-pulse-slow"
              )} />
              <span className="mono">
                {status === "loading" ? "Updating…" : lastUpdated
                  ? new Date(lastUpdated).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })
                  : "–"}
              </span>
            </div>

            {/* Mobile hamburger */}
            <button
              className="md:hidden p-2 rounded-lg border border-surface-border hover:bg-surface-hover transition-colors"
              onClick={() => setMobileOpen(o => !o)}
            >
              <span className="block w-4 h-px bg-gray-400 mb-1" />
              <span className="block w-4 h-px bg-gray-400 mb-1" />
              <span className="block w-3 h-px bg-gray-400" />
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-surface-border bg-surface-card animate-fade-in">
            {NAV.map(n => (
              <Link
                key={n.href}
                href={n.href}
                onClick={() => setMobileOpen(false)}
                className={clsx(
                  "flex items-center gap-3 px-6 py-3.5 text-sm font-medium transition-colors",
                  pathname === n.href ? "text-brand bg-brand/5" : "text-gray-400 hover:text-gray-100 hover:bg-surface-hover"
                )}
              >
                <span className="text-base">{n.icon}</span>
                {n.label}
              </Link>
            ))}
          </div>
        )}
      </header>

      {/* Price ticker bar */}
      <Ticker />
    </>
  );
}
