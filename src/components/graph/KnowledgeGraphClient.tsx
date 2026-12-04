"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, LayoutGrid, Network, Quote, Search, Sparkles } from "lucide-react";
import { ConstellationSvg } from "./ConstellationSvg";
import { cn } from "@/lib/utils";

export interface GraphConcept {
  id: string;
  slug: string;
  term: string;
  category: string;
  shortDefinition: string;
  evolutionSummary: string;
}

export interface GraphEdge {
  lessonId: string;
  conceptId: string;
  mentionCount: number;
  isPrimary: boolean;
  excerpt: string;
  lessonSlug: string;
  lessonTitle: string;
  numberLabel: string;
  degreeSlug: string;
  degreeTitle: string;
  accentColor: string;
}

export interface GraphConcurrence {
  id: string;
  kind: string;
  authorName: string;
  authorEra: string | null;
  introText: string;
  quoteText: string;
  lessonSlug: string;
  lessonTitle: string;
  degreeTitle: string;
  accentColor: string;
}

const CATEGORY_COLORS: Record<string, string> = {
  Metaphysics: "#B8860B",
  Consciousness: "#6D28D9",
  Cosmology: "#1D4ED8",
  Practice: "#0F766E",
  Tradition: "#9F1239",
  History: "#78350F",
};

export function KnowledgeGraphClient({
  concepts,
  edges,
  concurrences,
  initialConceptSlug,
}: {
  concepts: GraphConcept[];
  edges: GraphEdge[];
  concurrences: GraphConcurrence[];
  initialConceptSlug?: string;
}) {
  const [tab, setTab] = useState<"spiral" | "thinkers">("spiral");
  const [graphView, setGraphView] = useState<"constellation" | "grid">("constellation");
  const [selectedSlug, setSelectedSlug] = useState(
    initialConceptSlug && concepts.some((c) => c.slug === initialConceptSlug)
      ? initialConceptSlug
      : concepts[0]?.slug ?? ""
  );
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [thinkerSearch, setThinkerSearch] = useState("");

  const edgeCountByConceptId = useMemo(() => {
    const m = new Map<string, number>();
    for (const e of edges) {
      m.set(e.conceptId, (m.get(e.conceptId) ?? 0) + 1);
    }
    return m;
  }, [edges]);

  const categories = useMemo(
    () => Array.from(new Set(concepts.map((c) => c.category))),
    [concepts]
  );

  const visibleConcepts = useMemo(
    () =>
      categoryFilter === "all"
        ? concepts
        : concepts.filter((c) => c.category === categoryFilter),
    [concepts, categoryFilter]
  );

  const activeConcept =
    concepts.find((c) => c.slug === selectedSlug) ?? concepts[0] ?? null;

  const activeThread = useMemo(() => {
    if (!activeConcept) return [];
    return edges.filter((e) => e.conceptId === activeConcept.id);
  }, [activeConcept, edges]);

  const filteredConcurrences = useMemo(() => {
    const q = thinkerSearch.trim().toLowerCase();
    return concurrences.filter(
      (c) =>
        !q ||
        c.authorName.toLowerCase().includes(q) ||
        c.quoteText.toLowerCase().includes(q) ||
        c.degreeTitle.toLowerCase().includes(q)
    );
  }, [concurrences, thinkerSearch]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="border-b border-[var(--border-subtle)] pb-6">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent-primary)]">
          The Spiral Curriculum
        </span>
        <h1 className="font-display mt-1.5 text-3xl font-semibold text-[var(--text-primary)] sm:text-4xl">
          Knowledge Graph &amp; Thinkers Library
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm text-[var(--text-secondary)]">
          AMORC returns to core laws in deepening spirals across the degrees. Select any concept to trace its evolution from Atrium 1 through Degree 10, or browse every philosopher and master quoted in Concurrences.
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab("spiral")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-medium transition",
              tab === "spiral"
                ? "bg-[var(--text-primary)] text-[var(--bg-canvas)]"
                : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
            )}
          >
            <Network className="h-3.5 w-3.5" /> Concept Constellation ({concepts.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("thinkers")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-medium transition",
              tab === "thinkers"
                ? "bg-[var(--text-primary)] text-[var(--bg-canvas)]"
                : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
            )}
          >
            <Quote className="h-3.5 w-3.5" /> Thinkers &amp; Concurrences ({concurrences.length})
          </button>
        </div>
      </div>

      {tab === "spiral" ? (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Left: Concept Constellation Selector */}
          <div className="space-y-4 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setCategoryFilter("all")}
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-medium",
                    categoryFilter === "all"
                      ? "bg-[var(--text-primary)] text-[var(--bg-canvas)]"
                      : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                  )}
                >
                  All
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={cn(
                      "rounded-full px-3 py-1 text-xs font-medium",
                      categoryFilter === cat
                        ? "bg-[var(--text-primary)] text-[var(--bg-canvas)]"
                        : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
                <button
                  type="button"
                  onClick={() => setGraphView("constellation")}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium",
                    graphView === "constellation"
                      ? "bg-[var(--bg-elevated)] text-[var(--accent-gold)]"
                      : "text-[var(--text-muted)]"
                  )}
                >
                  <Sparkles className="h-3 w-3" /> Map
                </button>
                <button
                  type="button"
                  onClick={() => setGraphView("grid")}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium",
                    graphView === "grid"
                      ? "bg-[var(--bg-elevated)] text-[var(--text-primary)]"
                      : "text-[var(--text-muted)]"
                  )}
                >
                  <LayoutGrid className="h-3 w-3" /> Pills
                </button>
              </div>
            </div>

            {graphView === "constellation" ? (
              <ConstellationSvg
                concepts={visibleConcepts}
                edges={edges}
                selectedSlug={selectedSlug}
                onSelectSlug={setSelectedSlug}
              />
            ) : (
              <div className="flex flex-wrap gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                {visibleConcepts.map((c) => {
                  const count = edgeCountByConceptId.get(c.id) ?? 0;
                  const active = activeConcept?.slug === c.slug;
                  const dotColor = CATEGORY_COLORS[c.category] ?? "#0F766E";
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedSlug(c.slug)}
                      className={cn(
                        "inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition",
                        active
                          ? "border-[var(--accent-gold)] bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-sm ring-1 ring-[var(--accent-gold)]"
                          : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]/70 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
                      )}
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: dotColor }}
                      />
                      <span>{c.term}</span>
                      <span className="font-mono-tech text-[10px] text-[var(--text-muted)]">
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Spiral Curriculum Thread */}
          <div className="lg:col-span-6">
            {activeConcept && (
              <div className="space-y-5">
                <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-6">
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-white"
                    style={{
                      backgroundColor:
                        CATEGORY_COLORS[activeConcept.category] ?? "#0F766E",
                    }}
                  >
                    {activeConcept.category}
                  </span>
                  <h2 className="font-display mt-2 text-3xl font-semibold text-[var(--text-primary)]">
                    {activeConcept.term}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-primary)]">
                    {activeConcept.shortDefinition}
                  </p>
                  <p className="mt-2.5 rounded-xl bg-[var(--bg-surface)] p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                    <strong>Curriculum Spiral:</strong> {activeConcept.evolutionSummary}
                  </p>
                </div>

                <div className="space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Appearances Across Degrees ({activeThread.length} lessons)
                  </h3>
                  {activeThread.map((edge) => (
                    <Link
                      key={`${edge.lessonId}-${edge.conceptId}`}
                      href={`/read/${edge.lessonSlug}`}
                      className="block rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 transition hover:border-[var(--border-strong)]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold text-white"
                            style={{ backgroundColor: edge.accentColor }}
                          >
                            {edge.degreeTitle}
                          </span>
                          <span className="font-mono-tech text-[11px] text-[var(--text-muted)]">
                            {edge.numberLabel}
                          </span>
                        </div>
                        <span className="text-[11px] text-[var(--text-muted)]">
                          {edge.mentionCount} mentions
                        </span>
                      </div>
                      <h4 className="font-display mt-1.5 text-lg font-semibold text-[var(--text-primary)]">
                        {edge.lessonTitle}
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {edge.excerpt}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-[var(--text-muted)]" />
            <input
              value={thinkerSearch}
              onChange={(e) => setThinkerSearch(e.target.value)}
              placeholder="Filter by philosopher, scientist, or keyword..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2 pl-9 pr-3 text-xs text-[var(--text-primary)]"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {filteredConcurrences.map((c) => (
              <div
                key={c.id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold text-white"
                      style={{ backgroundColor: c.accentColor }}
                    >
                      {c.degreeTitle}
                    </span>
                    <span className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                      {c.kind === "story_of_light" ? "Story of Light" : "Concurrence"}
                    </span>
                  </div>
                  <h3 className="font-display mt-2 text-xl font-semibold text-[var(--text-primary)]">
                    {c.authorName}
                    {c.authorEra ? (
                      <span className="ml-1.5 text-sm font-normal text-[var(--text-muted)]">
                        ({c.authorEra})
                      </span>
                    ) : null}
                  </h3>
                  <p className="font-serif-reading mt-2 line-clamp-5 italic text-xs leading-relaxed text-[var(--text-secondary)]">
                    {c.quoteText}
                  </p>
                </div>

                <Link
                  href={`/read/${c.lessonSlug}`}
                  className="mt-4 inline-flex items-center gap-1 border-t border-[var(--border-subtle)] pt-3 text-xs font-medium text-[var(--accent-primary)] hover:underline"
                >
                  <BookOpen className="h-3.5 w-3.5" /> Read in {c.lessonTitle}
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
