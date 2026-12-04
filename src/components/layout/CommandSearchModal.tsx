"use client";

import React, { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search, X, BookOpen, Sparkles, Compass, ArrowRight } from "lucide-react";

interface SearchHit {
  slug: string;
  title: string;
  numberLabel: string;
  archetype: string;
  degreeTitle: string;
  degreeSlug: string;
  accentColor: string;
  snippet: string;
}

export function CommandSearchModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchHit[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 30);
    } else {
      setQuery("");
      setResults([]);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}&limit=8`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = await res.json();
          setResults(data.results ?? []);
        }
      } catch {
        // ignore abort
      } finally {
        setLoading(false);
      }
    }, 180);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-20 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-4 py-3.5">
          <Search className="h-5 w-5 text-[var(--text-muted)]" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") onClose();
              if (e.key === "Enter" && query.trim()) {
                onClose();
                router.push(`/search?q=${encodeURIComponent(query.trim())}`);
              }
            }}
            placeholder="Search monographs, concepts, philosophers, or exercises..."
            className="w-full bg-transparent text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
            aria-label="Close search"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3">
          {query.trim().length < 2 ? (
            <div className="space-y-2 p-2">
              <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                Quick Destinations
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {[
                  { href: "/curriculum", label: "Initiatory Journey & Degrees", icon: Compass },
                  { href: "/practice", label: "Practice Studio & Meditations", icon: Sparkles },
                  { href: "/practice/labs/cosmic-keyboard", label: "Cosmic Keyboard Lab", icon: Sparkles },
                  { href: "/graph", label: "Knowledge Graph & Thinkers", icon: BookOpen },
                ].map((item) => (
                  <button
                    key={item.href}
                    onClick={() => {
                      onClose();
                      router.push(item.href);
                    }}
                    className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-left text-sm text-[var(--text-primary)] transition hover:border-[var(--accent-gold)]"
                  >
                    <span className="flex items-center gap-2">
                      <item.icon className="h-4 w-4 text-[var(--accent-gold)]" />
                      {item.label}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                  </button>
                ))}
              </div>
            </div>
          ) : loading ? (
            <div className="py-8 text-center text-sm text-[var(--text-muted)]">
              Searching across all AMORC degrees...
            </div>
          ) : results.length === 0 ? (
            <div className="py-8 text-center text-sm text-[var(--text-muted)]">
              No matches found for &ldquo;{query}&rdquo;. Press Enter for advanced search filters.
            </div>
          ) : (
            <div className="space-y-1.5">
              {results.map((hit) => (
                <button
                  key={hit.slug}
                  onClick={() => {
                    onClose();
                    router.push(`/read/${hit.slug}`);
                  }}
                  className="w-full rounded-xl border border-transparent px-3.5 py-2.5 text-left transition hover:border-[var(--border-subtle)] hover:bg-[var(--bg-surface)]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-base font-semibold text-[var(--text-primary)]">
                      {hit.title}
                    </span>
                    <span
                      className="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium text-white"
                      style={{ backgroundColor: hit.accentColor }}
                    >
                      {hit.degreeTitle} · {hit.numberLabel}
                    </span>
                  </div>
                  {hit.snippet && (
                    <p
                      className="mt-1 line-clamp-2 text-xs text-[var(--text-secondary)] [&_mark]:rounded [&_mark]:bg-[var(--highlight-gold)] [&_mark]:px-0.5 [&_mark]:text-[var(--text-primary)]"
                      dangerouslySetInnerHTML={{ __html: hit.snippet }}
                    />
                  )}
                </button>
              ))}
              <button
                onClick={() => {
                  onClose();
                  router.push(`/search?q=${encodeURIComponent(query.trim())}`);
                }}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--bg-surface)] py-2.5 text-xs font-medium text-[var(--accent-primary)] hover:bg-[var(--bg-subtle)]"
              >
                View all search results for &ldquo;{query}&rdquo;
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
