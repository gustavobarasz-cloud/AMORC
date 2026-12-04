"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export interface GlossaryConcept {
  slug: string;
  term: string;
  aliasesJson: string;
  category: string;
  shortDefinition: string;
}

export function GlossaryHighlighter({
  text,
  glossary,
  highlightsForBlock,
}: {
  text: string;
  glossary: GlossaryConcept[];
  highlightsForBlock?: { id: string; quotedText: string; color: string; note?: string }[];
}) {
  const [activeConcept, setActiveConcept] = useState<GlossaryConcept | null>(null);

  // Highlight user's saved quotes + first occurrence of up to 3 glossary terms per paragraph
  const segments = useMemo(() => {
    // Build regex for top glossary terms
    const lookup = new Map<string, GlossaryConcept>();
    const patterns: string[] = [];
    for (const c of glossary) {
      lookup.set(c.term.toLowerCase(), c);
      patterns.push(c.term);
      try {
        const aliases = JSON.parse(c.aliasesJson) as string[];
        for (const a of aliases.slice(0, 2)) {
          if (a.length >= 4) {
            lookup.set(a.toLowerCase(), c);
            patterns.push(a);
          }
        }
      } catch {
        // ignore
      }
    }

    // Apply user highlight substrings first if present
    if (highlightsForBlock && highlightsForBlock.length > 0) {
      const h = highlightsForBlock[0];
      const idx = text.indexOf(h.quotedText);
      if (idx !== -1) {
        const before = text.slice(0, idx);
        const match = text.slice(idx, idx + h.quotedText.length);
        const after = text.slice(idx + h.quotedText.length);
        return [
          { type: "text" as const, value: before },
          { type: "highlight" as const, value: match, color: h.color, note: h.note },
          { type: "text" as const, value: after },
        ];
      }
    }

    if (patterns.length === 0) {
      return [{ type: "text" as const, value: text }];
    }

    // Sort longest first
    patterns.sort((a, b) => b.length - a.length);
    const escaped = patterns.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    const re = new RegExp(`(?<!\\w)(${escaped.join("|")})(?!\\w)`, "gi");

    const out: (
      | { type: "text"; value: string }
      | { type: "term"; value: string; concept: GlossaryConcept }
      | { type: "highlight"; value: string; color: string; note?: string }
    )[] = [];

    let lastIndex = 0;
    const seenSlugs = new Set<string>();
    let match: RegExpExecArray | null;
    while ((match = re.exec(text)) !== null) {
      const matchedText = match[0];
      const concept = lookup.get(matchedText.toLowerCase());
      if (!concept || seenSlugs.has(concept.slug) || seenSlugs.size >= 3) {
        continue;
      }
      seenSlugs.add(concept.slug);
      if (match.index > lastIndex) {
        out.push({ type: "text", value: text.slice(lastIndex, match.index) });
      }
      out.push({ type: "term", value: matchedText, concept });
      lastIndex = match.index + matchedText.length;
    }

    if (lastIndex < text.length) {
      out.push({ type: "text", value: text.slice(lastIndex) });
    }
    return out.length > 0 ? out : [{ type: "text" as const, value: text }];
  }, [text, glossary, highlightsForBlock]);

  const highlightBg = (color: string) => {
    switch (color) {
      case "teal":
        return "var(--highlight-teal)";
      case "violet":
        return "var(--highlight-violet)";
      case "rose":
        return "var(--highlight-rose)";
      default:
        return "var(--highlight-gold)";
    }
  };

  return (
    <span className="relative">
      {segments.map((seg, i) => {
        if (seg.type === "text") {
          return <React.Fragment key={i}>{seg.value}</React.Fragment>;
        }
        if (seg.type === "highlight") {
          return (
            <mark
              key={i}
              title={seg.note || "Saved highlight"}
              style={{ backgroundColor: highlightBg(seg.color) }}
              className="rounded px-0.5 text-inherit"
            >
              {seg.value}
            </mark>
          );
        }
        return (
          <button
            key={i}
            type="button"
            onClick={() =>
              setActiveConcept((prev) =>
                prev?.slug === seg.concept.slug ? null : seg.concept
              )
            }
            className="inline cursor-pointer border-b border-dotted border-[var(--accent-gold)] text-inherit transition hover:bg-[var(--highlight-gold)]"
          >
            {seg.value}
          </button>
        );
      })}

      {activeConcept && (
        <span className="my-2 block rounded-xl border border-[var(--accent-gold)]/50 bg-[var(--bg-surface)] p-3.5 text-left font-sans text-xs shadow-md">
          <span className="flex items-center justify-between gap-2">
            <span className="font-display text-sm font-semibold text-[var(--text-primary)]">
              {activeConcept.term}
            </span>
            <span className="rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-muted)]">
              {activeConcept.category}
            </span>
          </span>
          <span className="mt-1 block leading-relaxed text-[var(--text-secondary)]">
            {activeConcept.shortDefinition}
          </span>
          <span className="mt-2 flex items-center justify-between">
            <Link
              href={`/graph?concept=${activeConcept.slug}`}
              className="inline-flex items-center gap-1 font-medium text-[var(--accent-primary)] hover:underline"
            >
              Trace across all degrees <ArrowRight className="h-3 w-3" />
            </Link>
            <button
              type="button"
              onClick={() => setActiveConcept(null)}
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              Close
            </button>
          </span>
        </span>
      )}
    </span>
  );
}
