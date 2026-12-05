"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Flame,
  Plus,
  Search,
  Sparkles,
  Timer,
  X,
} from "lucide-react";
import { getVaultDb } from "@/lib/client-db";
import { ALL_LABS } from "@/lib/labs-registry";
import { MeditationTimer } from "./MeditationTimer";
import { SummaryFlashcards, type SummaryCardItem } from "./SummaryFlashcards";
import { cn } from "@/lib/utils";
import { PLATE_BY_ID } from "@/art/plates";
import { PlateImage } from "@/components/art/PlateArt";

export interface PracticeItem {
  id: string;
  lessonId: string;
  degreeId: string;
  title: string;
  category: string;
  sourceSection: string;
  instructionsMd: string;
  vowelSound: string | null;
  suggestedMinutes: number;
  interactiveLabSlug: string | null;
  lessonSlug: string;
  lessonTitle: string;
  degreeTitle: string;
  degreeSlug: string;
  accentColor: string;
}

export function PracticeStudioClient({
  practices,
  summaryCards,
  initialTab = "directory",
}: {
  practices: PracticeItem[];
  summaryCards: SummaryCardItem[];
  initialTab?: string;
}) {
  const [tab, setTab] = useState<"directory" | "timer" | "review" | "labs">(
    initialTab === "review"
      ? "review"
      : initialTab === "timer"
        ? "timer"
        : initialTab === "labs"
          ? "labs"
          : "directory"
  );
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [loggingItem, setLoggingItem] = useState<PracticeItem | null>(null);
  const [durationMinutes, setDurationMinutes] = useState(15);
  const [conditions, setConditions] = useState("Quiet Sanctum, Evening");
  const [observationsMd, setObservationsMd] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const categories = useMemo(
    () => Array.from(new Set(practices.map((p) => p.category))).sort(),
    [practices]
  );

  const filteredPractices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return practices.filter((p) => {
      if (categoryFilter !== "all" && p.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.instructionsMd.toLowerCase().includes(q) ||
        p.degreeTitle.toLowerCase().includes(q) ||
        (p.vowelSound ?? "").toLowerCase().includes(q)
      );
    });
  }, [practices, categoryFilter, searchQuery]);

  const handleSaveLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loggingItem || !observationsMd.trim()) return;
    await getVaultDb().practiceLogs.put({
      id: `pl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      practiceId: loggingItem.id,
      practiceTitle: loggingItem.title,
      lessonSlug: loggingItem.lessonSlug,
      degreeSlug: loggingItem.degreeSlug,
      performedAt: new Date().toISOString(),
      durationMinutes,
      conditions: conditions.trim(),
      observationsMd: observationsMd.trim(),
    });
    setLoggingItem(null);
    setObservationsMd("");
    setToast("Practice observation saved to Living Study Notebook.");
    setTimeout(() => setToast(null), 3500);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="border-b border-[var(--border-subtle)] pb-6">
        <div className="grid gap-6 md:grid-cols-12 md:items-center">
        <div className="md:col-span-7 md:order-1 order-2">
        <span className="font-fell-sc text-sm tracking-[0.18em] text-[var(--rubric,var(--accent-primary))]">
          Experiential Alchemy
        </span>
        <h1 className="font-display rubric-first mt-1.5 text-3xl font-semibold text-[var(--text-primary)] sm:text-4xl">
          Practice Studio &amp; Interactive Labs
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-[var(--text-secondary)]">
          Every meditation, vowel intonation, home experiment, and practical application across all 10 Degrees — paired with a Sanctum Timer, Spaced-Repetition Deck, and Interactive Labs.
        </p>
        </div>
        <div className="order-1 md:order-2 md:col-span-5">
          <PlateImage
            plate={PLATE_BY_ID["gemini-6-loggia"]}
            ray
            eager
            caption="The Loggia of Practice · Plate VI"
          />
        </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {[
            { id: "directory", label: `All Practices (${practices.length})`, icon: Sparkles },
            { id: "timer", label: "Sanctum Timer", icon: Timer },
            { id: "review", label: `Summary Flashcards (${summaryCards.length})`, icon: BookOpen },
            { id: "labs", label: `Interactive Labs (${ALL_LABS.length})`, icon: Flame },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-medium transition",
                tab === t.id
                  ? "bg-[var(--text-primary)] text-[var(--bg-canvas)]"
                  : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              )}
            >
              <t.icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {toast && (
        <div className="mt-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-600">
          {toast}
        </div>
      )}

      <div className="mt-6">
        {tab === "timer" && <MeditationTimer />}

        {tab === "review" && <SummaryFlashcards cards={summaryCards} />}

        {tab === "labs" && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ALL_LABS.map((lab) => (
              <Link
                key={lab.slug}
                href={`/practice/labs/${lab.slug}`}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 transition hover:-translate-y-0.5 hover:border-[var(--accent-gold)] hover:shadow-md"
              >
                <div
                  className="absolute inset-x-0 top-0 h-1"
                  style={{ backgroundColor: lab.accentColor }}
                />
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-gold)]">
                      {lab.degreeBadge}
                    </span>
                    <span className="rounded-full bg-[var(--bg-surface)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-muted)]">
                      {lab.category}
                    </span>
                  </div>
                  <h3 className="font-display mt-2 text-2xl font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-gold)]">
                    {lab.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {lab.shortDesc}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)]">
                  Open Interactive Lab <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        )}

        {tab === "directory" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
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
                      "rounded-full px-3 py-1 text-xs font-medium capitalize",
                      categoryFilter === cat
                        ? "bg-[var(--text-primary)] text-[var(--bg-canvas)]"
                        : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                    )}
                  >
                    {cat.replace("_", " ")}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-[var(--text-muted)]" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search exercises or vowels..."
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2 pl-9 pr-3 text-xs text-[var(--text-primary)]"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {filteredPractices.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white"
                        style={{ backgroundColor: p.accentColor }}
                      >
                        {p.degreeTitle}
                      </span>
                      <span className="rounded-full bg-[var(--bg-surface)] px-2.5 py-0.5 text-[10px] font-medium capitalize text-[var(--text-muted)]">
                        {p.category.replace("_", " ")}
                      </span>
                    </div>

                    <h3 className="font-display mt-2 text-lg font-semibold text-[var(--text-primary)]">
                      {p.title}
                    </h3>
                    {p.vowelSound && (
                      <p className="mt-1 font-mono-tech text-xs font-semibold text-[var(--accent-gold)]">
                        Vowel Intonation: {p.vowelSound}
                      </p>
                    )}
                    <p className="mt-2 line-clamp-4 whitespace-pre-line text-xs leading-relaxed text-[var(--text-secondary)]">
                      {p.instructionsMd}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                    <Link
                      href={`/read/${p.lessonSlug}`}
                      className="text-xs font-medium text-[var(--accent-primary)] hover:underline"
                    >
                      Open Lesson →
                    </Link>
                    <div className="flex items-center gap-2">
                      {p.interactiveLabSlug && (
                        <Link
                          href={`/practice/labs/${p.interactiveLabSlug}`}
                          className="rounded-lg bg-[var(--highlight-gold)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent-gold)]"
                        >
                          Open Lab
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setLoggingItem(p);
                          setDurationMinutes(p.suggestedMinutes);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-[var(--text-primary)] px-2.5 py-1 text-[11px] font-medium text-[var(--bg-canvas)] hover:opacity-90"
                      >
                        <Plus className="h-3 w-3" /> Log Practice
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Log Practice Modal */}
      {loggingItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setLoggingItem(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                Log Practice Observation
              </h3>
              <button
                type="button"
                onClick={() => setLoggingItem(null)}
                className="rounded p-1 text-[var(--text-muted)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-xs text-[var(--accent-gold)]">{loggingItem.title}</p>

            <form onSubmit={handleSaveLog} className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[var(--text-secondary)]">
                    Duration (minutes)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={180}
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-sm text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[var(--text-secondary)]">
                    Sanctum Conditions
                  </label>
                  <input
                    value={conditions}
                    onChange={(e) => setConditions(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-sm text-[var(--text-primary)]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs text-[var(--text-secondary)]">
                  Observations &amp; Results
                </label>
                <textarea
                  rows={4}
                  required
                  value={observationsMd}
                  onChange={(e) => setObservationsMd(e.target.value)}
                  placeholder="Describe your experience, impressions, or experimental outcome..."
                  className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-sm text-[var(--text-primary)]"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-[var(--text-primary)] py-2.5 text-sm font-medium text-[var(--bg-canvas)]"
              >
                Save to Living Notebook
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
