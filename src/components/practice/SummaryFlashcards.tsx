"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { CheckCircle2, RotateCw, Sparkles } from "lucide-react";
import { getVaultDb } from "@/lib/client-db";
import {
  calculateNextReview,
  INITIAL_SM2_STATE,
  type ReviewQuality,
} from "@/lib/sm2";

export interface SummaryCardItem {
  id: string;
  lessonId: string;
  degreeId: string;
  orderIndex: number;
  principleText: string;
  promptQuestion: string;
  lessonSlug: string;
  lessonTitle: string;
  degreeTitle: string;
  degreeSlug: string;
  accentColor: string;
}

export function SummaryFlashcards({
  cards,
}: {
  cards: SummaryCardItem[];
}) {
  const [degreeFilter, setDegreeFilter] = useState("all");
  const [revealed, setRevealed] = useState(false);

  const reviewRows = useLiveQuery(
    async () => {
      try {
        return await getVaultDb().reviewProgress.toArray();
      } catch {
        return [];
      }
    },
    [],
    []
  );

  const reviewMap = useMemo(
    () => new Map(reviewRows.map((r) => [r.summaryCardId, r])),
    [reviewRows]
  );

  const degreeOptions = useMemo(() => {
    const m = new Map<string, string>();
    for (const c of cards) m.set(c.degreeSlug, c.degreeTitle);
    return Array.from(m.entries());
  }, [cards]);

  const queue = useMemo(() => {
    const nowIso = new Date().toISOString();
    const filtered =
      degreeFilter === "all"
        ? cards
        : cards.filter((c) => c.degreeSlug === degreeFilter);

    // Due or never reviewed come first
    return filtered.filter((c) => {
      const st = reviewMap.get(c.id);
      return !st || st.nextReviewAt <= nowIso;
    });
  }, [cards, degreeFilter, reviewMap]);

  const currentCard = queue[0] ?? null;

  const gradeCard = async (quality: ReviewQuality) => {
    if (!currentCard) return;
    const prev = reviewMap.get(currentCard.id) ?? INITIAL_SM2_STATE;
    const next = calculateNextReview(prev, quality);
    await getVaultDb().reviewProgress.put({
      summaryCardId: currentCard.id,
      ...next,
    });
    setRevealed(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
            Pre-Sanctum Summary Review Deck
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Spaced-repetition flashcards generated from every monograph&rsquo;s ¶ Summary principles ({queue.length} due now).
          </p>
        </div>

        <select
          value={degreeFilter}
          onChange={(e) => {
            setDegreeFilter(e.target.value);
            setRevealed(false);
          }}
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
        >
          <option value="all">All Degrees ({cards.length} cards)</option>
          {degreeOptions.map(([slug, title]) => (
            <option key={slug} value={slug}>
              {title}
            </option>
          ))}
        </select>
      </div>

      {!currentCard ? (
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-10 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
          <h3 className="font-display mt-3 text-2xl font-semibold text-[var(--text-primary)]">
            All Summary Cards Reviewed
          </h3>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Your inner reflections for this selection are up to date. Switch degree filters or return on your next sanctum period.
          </p>
        </div>
      ) : (
        <div className="rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-6 sm:p-8 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <span
              className="rounded-full px-3 py-0.5 text-xs font-semibold text-white"
              style={{ backgroundColor: currentCard.accentColor }}
            >
              {currentCard.degreeTitle}
            </span>
            <Link
              href={`/read/${currentCard.lessonSlug}`}
              className="text-xs font-medium text-[var(--accent-primary)] hover:underline"
            >
              {currentCard.lessonTitle} →
            </Link>
          </div>

          <div className="mt-6">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-gold)]">
              <Sparkles className="h-3.5 w-3.5" /> Contemplation Prompt
            </span>
            <p className="font-serif-reading mt-2 text-lg leading-relaxed text-[var(--text-primary)]">
              {currentCard.promptQuestion}
            </p>
          </div>

          {revealed ? (
            <div className="mt-6 space-y-5 border-t border-[var(--border-subtle)] pt-5">
              <div className="rounded-2xl bg-[var(--bg-surface)] p-4">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Core Monograph Principle
                </span>
                <p className="font-serif-reading mt-1.5 text-base leading-relaxed text-[var(--text-primary)]">
                  {currentCard.principleText}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => void gradeCard(1)}
                  className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-500/20"
                >
                  Revisit Tomorrow (Again)
                </button>
                <button
                  type="button"
                  onClick={() => void gradeCard(4)}
                  className="rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--highlight-teal)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)]"
                >
                  Assimilated (Good)
                </button>
                <button
                  type="button"
                  onClick={() => void gradeCard(5)}
                  className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2 text-xs font-semibold text-emerald-600"
                >
                  Deeply Clear (Easy)
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={() => setRevealed(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--text-primary)] px-5 py-2.5 text-sm font-medium text-[var(--bg-canvas)] hover:opacity-90"
              >
                <RotateCw className="h-4 w-4" /> Reveal Principle
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
