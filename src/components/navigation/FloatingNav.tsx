"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Menu, Sparkles, X } from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Launch" },
  { href: "/explorer", label: "Solar System" },
  { href: "/frontier", label: "Rocket Flight" },
  { href: "/planets", label: "Planets" },
  { href: "/missions", label: "Missions" },
  { href: "/observatory", label: "My Observatory" },
  { href: "/about", label: "About" },
];

export function FloatingNav({ onOpenAssistant }: { onOpenAssistant?: () => void }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="fixed top-0 inset-x-0 z-40 pointer-events-none px-4 pt-4 sm:px-6">
      <nav
        aria-label="Primary observatory navigation"
        className="pointer-events-auto mx-auto flex max-w-6xl items-center justify-between rounded-full observatory-glass px-4 py-2.5 shadow-[0_12px_40px_rgba(3,7,18,0.55)]"
      >
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2.5 px-2 py-1 text-sm font-display font-bold tracking-[0.22em] text-[#DCE7F5] uppercase"
        >
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 rounded-full bg-[#70C8FF] shadow-[0_0_12px_rgba(112,200,255,0.85)]"
          />
          <span>COSMORA</span>
        </Link>

        {/* Desktop Links */}
        <ul className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative px-3.5 py-1.5 text-xs font-mono-hud uppercase tracking-[0.14em] transition-colors rounded-full ${
                    active ? "text-[#DCE7F5]" : "text-[#91A1B8] hover:text-[#DCE7F5]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={prefersReducedMotion ? undefined : "nav-active-pill"}
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                      className="absolute inset-0 -z-10 rounded-full bg-[#70C8FF]/15 border border-[#70C8FF]/40"
                    />
                  )}
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenAssistant}
            className="inline-flex items-center gap-2 rounded-full border border-[#A78BFA]/45 bg-[#A78BFA]/15 px-3.5 py-1.5 text-xs font-mono-hud uppercase tracking-[0.14em] text-[#DCE7F5] hover:bg-[#A78BFA]/25 hover:border-[#A78BFA] transition-colors cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
            <span>COSMO AI</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-observatory-menu"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="md:hidden inline-flex items-center justify-center rounded-full border border-[#DCE7F5]/15 p-2 text-[#DCE7F5] hover:bg-white/10"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          id="mobile-observatory-menu"
          className="pointer-events-auto md:hidden mx-auto mt-2 max-w-6xl rounded-2xl observatory-glass p-3 shadow-2xl"
        >
          <ul className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`block rounded-xl px-4 py-2.5 text-xs font-mono-hud uppercase tracking-[0.15em] ${
                      active
                        ? "bg-[#70C8FF]/15 text-[#DCE7F5] border border-[#70C8FF]/35"
                        : "text-[#91A1B8] hover:text-[#DCE7F5] hover:bg-white/5"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </header>
  );
}
