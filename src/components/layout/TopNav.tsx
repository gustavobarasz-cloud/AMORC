"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  BookOpen,
  Sparkles,
  NotebookPen,
  Network,
  LibraryBig,
  Palette,
  Search,
  Sun,
  Moon,
  ScrollText,
  Menu,
  X,
} from "lucide-react";
import { useSanctumPreferences } from "./ThemeProvider";
import { CommandSearchModal } from "./CommandSearchModal";
import { cn } from "@/lib/utils";
import type { SanctumTheme } from "@/lib/client-db";

const NAV_ITEMS = [
  { href: "/", label: "Sanctum", icon: Compass },
  { href: "/curriculum", label: "Curriculum", icon: BookOpen },
  { href: "/practice", label: "Practice", icon: Sparkles },
  { href: "/notebook", label: "Notebook", icon: NotebookPen },
  { href: "/graph", label: "Knowledge Graph", icon: Network },
  { href: "/library", label: "Library", icon: LibraryBig },
  { href: "/atelier", label: "Atelier", icon: Palette },
];

const THEMES: { id: SanctumTheme; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "parchment", label: "Rubedo vellum", icon: Sun },
  { id: "sepia", label: "Sepia", icon: ScrollText },
  { id: "midnight", label: "Midnight", icon: Moon },
];

export function TopNav() {
  const pathname = usePathname();
  const { prefs, setTheme } = useSanctumPreferences();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--accent-gold)]/40 bg-[var(--bg-surface)] text-[var(--accent-gold)] shadow-xs transition group-hover:scale-105">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7">
                <polygon points="12,3 21,19 3,19" />
                <path d="M12 9v6M9.5 12.5h5" />
                <circle cx="12" cy="12.5" r="1.4" />
              </svg>
            </div>
            <div className="leading-tight">
              <span className="font-display block whitespace-nowrap text-lg font-semibold tracking-wide text-[var(--text-primary)]">
                Digital Sanctum
              </span>
              <span className="block whitespace-nowrap text-[10px] font-medium uppercase tracking-[0.2em] text-[var(--text-muted)]">
                AMORC Study Archive
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-0.5 md:flex">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-2 text-sm font-medium transition",
                    active
                      ? "bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
                  )}
                >
                  <item.icon className="h-4 w-4 text-[var(--accent-gold)]" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-sm text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            >
              <Search className="h-4 w-4" />
              <span className="hidden xl:inline">Search</span>
              <kbd className="hidden rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1.5 py-0.5 font-mono-tech text-[10px] text-[var(--text-muted)] 2xl:inline">
                Ctrl K
              </kbd>
            </button>

            <div className="hidden items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 sm:flex">
              {THEMES.map((t) => {
                const Icon = t.icon;
                const active = prefs.theme === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setTheme(t.id)}
                    title={`${t.label} theme`}
                    className={cn(
                      "rounded-lg p-1.5 transition",
                      active
                        ? "bg-[var(--bg-elevated)] text-[var(--accent-gold)] shadow-xs"
                        : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    )}
                    aria-label={`${t.label} theme`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => setMobileOpen((p) => !p)}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 text-[var(--text-primary)] md:hidden"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 md:hidden">
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium",
                      active
                        ? "bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                        : "text-[var(--text-secondary)]"
                    )}
                  >
                    <item.icon className="h-4 w-4 text-[var(--accent-gold)]" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
            <div className="mt-3 flex items-center gap-2 border-t border-[var(--border-subtle)] pt-3">
              <span className="text-xs text-[var(--text-muted)]">Theme:</span>
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTheme(t.id)}
                  className={cn(
                    "rounded-lg px-2.5 py-1 text-xs font-medium",
                    prefs.theme === t.id
                      ? "bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                      : "text-[var(--text-muted)]"
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      <CommandSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
