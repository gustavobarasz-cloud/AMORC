"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Compass,
  Flame,
  NotebookPen,
  Network,
  Sparkles,
  Unlock,
} from "lucide-react";
import { getVaultDb } from "@/lib/client-db";
import { useSanctumPreferences } from "@/components/layout/ThemeProvider";
import { cn } from "@/lib/utils";

export interface DashboardDegreeItem {
  id: string;
  slug: string;
  title: string;
  traditionalTitle: string | null;
  motto: string | null;
  summary: string;
  emblemPath: string | null;
  accentColor: string;
  lessons: {
    id: string;
    slug: string;
    title: string;
    numberLabel: string;
    archetype: string;
    estimatedMinutes: number;
  }[];
}

export interface DashboardSectionItem {
  id: string;
  slug: string;
  name: string;
  description: string;
  orderIndex: number;
  accentColor: string;
  degrees: DashboardDegreeItem[];
}

export interface DashboardStats {
  lessons: number;
  practices: number;
  summaryCards: number;
  concurrences: number;
  concepts: number;
  sourceFiles: number;
}

export function SanctumDashboard({
  sections,
  stats,
}: {
  sections: DashboardSectionItem[];
  stats: DashboardStats;
}) {
  const { prefs, setPacingMode } = useSanctumPreferences();
  const [selectedSectionSlug, setSelectedSectionSlug] = useState<string>("all");

  const progressRows = useLiveQuery(
    async () => {
      try {
        return await getVaultDb().lessonProgress.toArray();
      } catch {
        return [];
      }
    },
    [],
    []
  );

  const reflectionsCount = useLiveQuery(
    async () => {
      try {
        return await getVaultDb().reflections.count();
      } catch {
        return 0;
      }
    },
    [],
    0
  );

  const practiceLogsCount = useLiveQuery(
    async () => {
      try {
        return await getVaultDb().practiceLogs.count();
      } catch {
        return 0;
      }
    },
    [],
    0
  );

  const dueReviewsCount = useLiveQuery(
    async () => {
      try {
        const nowIso = new Date().toISOString();
        const rows = await getVaultDb().reviewProgress.toArray();
        return rows.filter((r) => r.nextReviewAt <= nowIso).length;
      } catch {
        return 0;
      }
    },
    [],
    0
  );

  const allLessonsFlat = useMemo(() => {
    const out: (DashboardDegreeItem["lessons"][number] & {
      degreeTitle: string;
      degreeSlug: string;
      accentColor: string;
    })[] = [];
    for (const sec of sections) {
      for (const deg of sec.degrees) {
        for (const les of deg.lessons) {
          out.push({
            ...les,
            degreeTitle: deg.title,
            degreeSlug: deg.slug,
            accentColor: deg.accentColor,
          });
        }
      }
    }
    return out;
  }, [sections]);

  const progressMap = useMemo(() => {
    const m = new Map<string, (typeof progressRows)[number]>();
    for (const row of progressRows) {
      m.set(row.lessonSlug, row);
    }
    return m;
  }, [progressRows]);

  const completedCount = useMemo(
    () => progressRows.filter((p) => p.status === "completed").length,
    [progressRows]
  );

  const continueLesson = useMemo(() => {
    // Most recently read in-progress lesson, else first unread lesson
    const sorted = [...progressRows].sort((a, b) =>
      b.lastReadAt.localeCompare(a.lastReadAt)
    );
    const inProg = sorted.find((p) => p.status === "in_progress");
    if (inProg) {
      const found = allLessonsFlat.find((l) => l.slug === inProg.lessonSlug);
      if (found) return found;
    }
    const firstUnread = allLessonsFlat.find(
      (l) => progressMap.get(l.slug)?.status !== "completed"
    );
    return firstUnread ?? allLessonsFlat[0] ?? null;
  }, [allLessonsFlat, progressMap, progressRows]);

  const lastCompletedLesson = useMemo(() => {
    const completed = progressRows
      .filter((p) => p.status === "completed" && p.completedAt)
      .sort((a, b) => (b.completedAt ?? "").localeCompare(a.completedAt ?? ""));
    if (completed.length === 0) return null;
    return allLessonsFlat.find((l) => l.slug === completed[0].lessonSlug) ?? null;
  }, [allLessonsFlat, progressRows]);

  const visibleSections =
    selectedSectionSlug === "all"
      ? sections
      : sections.filter((s) => s.slug === selectedSectionSlug);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
      {/* Hero Sanctum Header */}
      <section className="relative overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="space-y-5 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--accent-gold)]/40 bg-[var(--bg-elevated)] px-3.5 py-1 text-xs font-medium tracking-wider uppercase text-[var(--accent-gold)]">
              <Compass className="h-3.5 w-3.5" />
              Rosicrucian Digital Sanctum
            </div>
            <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight text-[var(--text-primary)] sm:text-5xl">
              Know thyself, and thou shalt know the universe.
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-[var(--text-secondary)]">
              Your complete AMORC curriculum — {stats.sourceFiles} source monographs unified into{" "}
              {stats.lessons} structured lessons, {stats.practices} practices &amp; meditations,{" "}
              {stats.summaryCards} review principles, and interactive vibratory laboratories.
            </p>

            {/* Pacing Mode Toggle */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1">
                <button
                  onClick={() => setPacingMode("sanctum_weekly")}
                  className={cn(
                    "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition",
                    prefs.pacingMode === "sanctum_weekly"
                      ? "bg-[var(--bg-subtle)] text-[var(--text-primary)] shadow-xs"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  )}
                >
                  <CalendarClock className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
                  Sanctum Weekly Pace
                </button>
                <button
                  onClick={() => setPacingMode("free_study")}
                  className={cn(
                    "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition",
                    prefs.pacingMode === "free_study"
                      ? "bg-[var(--bg-subtle)] text-[var(--text-primary)] shadow-xs"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  )}
                >
                  <Unlock className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                  Free Study Mode
                </button>
              </div>
              <span className="text-xs text-[var(--text-muted)]">
                {prefs.pacingMode === "sanctum_weekly"
                  ? "Honors the traditional 1 monograph per week rhythm & pre-sanctum recap."
                  : "Unrestricted exploration across all 10 Degrees, Manifestos, and Fragments."}
              </span>
            </div>
          </div>

          {/* Continue Reading Card */}
          <div className="lg:col-span-5">
            {continueLesson ? (
              <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-6 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    {progressMap.get(continueLesson.slug)?.status === "in_progress"
                      ? "Continue Sanctum Study"
                      : "Next Recommended Study"}
                  </span>
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[11px] font-medium text-white"
                    style={{ backgroundColor: continueLesson.accentColor }}
                  >
                    {continueLesson.degreeTitle}
                  </span>
                </div>
                <h2 className="font-display mt-3 text-2xl font-semibold text-[var(--text-primary)]">
                  {continueLesson.title}
                </h2>
                <p className="mt-1.5 text-xs text-[var(--text-muted)]">
                  {continueLesson.numberLabel} · ~{continueLesson.estimatedMinutes} min read
                </p>

                {lastCompletedLesson && prefs.pacingMode === "sanctum_weekly" && (
                  <div className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)]">
                    <span className="font-semibold text-[var(--accent-gold)]">
                      Pre-Sanctum Recap:
                    </span>{" "}
                    Revisit summary of{" "}
                    <Link
                      href={`/read/${lastCompletedLesson.slug}#summary`}
                      className="underline decoration-[var(--accent-gold)] underline-offset-2"
                    >
                      {lastCompletedLesson.title}
                    </Link>{" "}
                    before beginning.
                  </div>
                )}

                <div className="mt-5 flex flex-wrap gap-2.5">
                  <Link
                    href={`/read/${continueLesson.slug}`}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--text-primary)] px-4 py-2.5 text-sm font-medium text-[var(--bg-canvas)] transition hover:opacity-90"
                  >
                    Enter Sanctum
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href={`/curriculum/${continueLesson.degreeSlug}`}
                    className="inline-flex items-center justify-center rounded-xl border border-[var(--border-subtle)] px-4 py-2.5 text-sm font-medium text-[var(--text-secondary)] transition hover:bg-[var(--bg-surface)]"
                  >
                    Degree Portal
                  </Link>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 text-sm text-[var(--text-muted)]">
                Curriculum loading...
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Personal Telemetry & Quick Pillars */}
      <section className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <Link
          href="/curriculum"
          className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 transition hover:border-[var(--accent-gold)]"
        >
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Curriculum Progress</span>
            <BookOpen className="h-4 w-4 text-[var(--accent-gold)]" />
          </div>
          <p className="font-display mt-2 text-2xl font-semibold text-[var(--text-primary)]">
            {completedCount} <span className="text-sm font-normal text-[var(--text-muted)]">/ {stats.lessons}</span>
          </p>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">Lessons completed</p>
        </Link>

        <Link
          href="/practice"
          className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 transition hover:border-[var(--accent-gold)]"
        >
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Practice Studio</span>
            <Sparkles className="h-4 w-4 text-[var(--accent-primary)]" />
          </div>
          <p className="font-display mt-2 text-2xl font-semibold text-[var(--text-primary)]">
            {practiceLogsCount} <span className="text-sm font-normal text-[var(--text-muted)]">logged</span>
          </p>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            {dueReviewsCount > 0 ? `${dueReviewsCount} summary reviews due` : `${stats.practices} exercises ready`}
          </p>
        </Link>

        <Link
          href="/notebook"
          className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 transition hover:border-[var(--accent-gold)]"
        >
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Living Notebook</span>
            <NotebookPen className="h-4 w-4 text-[var(--accent-gold)]" />
          </div>
          <p className="font-display mt-2 text-2xl font-semibold text-[var(--text-primary)]">
            {reflectionsCount}
          </p>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">Time-capsule reflections</p>
        </Link>

        <Link
          href="/graph"
          className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 transition hover:border-[var(--accent-gold)]"
        >
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Knowledge Graph</span>
            <Network className="h-4 w-4 text-[var(--accent-primary)]" />
          </div>
          <p className="font-display mt-2 text-2xl font-semibold text-[var(--text-primary)]">
            {stats.concepts}
          </p>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            Cross-degree threads · {stats.concurrences} quotes
          </p>
        </Link>
      </section>

      {/* Signature Interactive Labs Highlight */}
      <section className="mt-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
              Interactive Mystical &amp; Scientific Labs
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Static diagrams transformed into hands-on simulations &amp; self-checking worksheets.
            </p>
          </div>
          <Link
            href="/practice"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-primary)] hover:underline"
          >
            Open Practice Studio <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            {
              slug: "cosmic-keyboard",
              title: "Cosmic Keyboard of Spirit",
              badge: "Degree 1 · No. 3",
              desc: "Explore all 15 vibratory octaves from Matter to Spirit Energy with playable musical scale & color spectrum.",
            },
            {
              slug: "wave-vibration",
              title: "Wave & Vibration Simulator",
              badge: "Degree 1 · No. 2",
              desc: "Manipulate Frequency (F), Period (T), Wavelength (L = C/F), and Amplitude in real time.",
            },
            {
              slug: "theosophical-reduction",
              title: "Pythagorean Polarity Lab",
              badge: "Degree 1 · No. 3",
              desc: "Interactive theosophical digit reducer (9 = 0) and self-checking polarity worksheet.",
            },
          ].map((lab) => (
            <Link
              key={lab.slug}
              href={`/practice/labs/${lab.slug}`}
              className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 transition hover:border-[var(--accent-gold)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent-gold)]">
                    <Flame className="h-3 w-3" /> {lab.badge}
                  </span>
                </div>
                <h3 className="font-display mt-1.5 text-lg font-semibold text-[var(--text-primary)]">
                  {lab.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {lab.desc}
                </p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-primary)]">
                Launch Lab <ArrowRight className="h-3 w-3" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Initiatory Journey Map */}
      <section className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl">
              The Initiatory Journey Map
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Progress from the Postulant threshold through the Three Atriums, Nine Temple Degrees, and the Tenth Illuminati Degree.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setSelectedSectionSlug("all")}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-medium transition",
                selectedSectionSlug === "all"
                  ? "bg-[var(--text-primary)] text-[var(--bg-canvas)]"
                  : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
              )}
            >
              All 4 Sections
            </button>
            {sections.map((sec) => (
              <button
                key={sec.id}
                onClick={() => setSelectedSectionSlug(sec.slug)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-medium transition",
                  selectedSectionSlug === sec.slug
                    ? "bg-[var(--text-primary)] text-[var(--bg-canvas)]"
                    : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                )}
              >
                {sec.name.replace(" Section", "")}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 space-y-8">
          {visibleSections.map((sec) => (
            <div key={sec.id} className="space-y-4">
              <div className="flex items-baseline justify-between border-b border-[var(--border-subtle)] pb-2">
                <div>
                  <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                    {sec.name}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)]">{sec.description}</p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {sec.degrees.map((deg) => {
                  const total = deg.lessons.length;
                  const done = deg.lessons.filter(
                    (l) => progressMap.get(l.slug)?.status === "completed"
                  ).length;
                  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

                  return (
                    <Link
                      key={deg.id}
                      href={`/curriculum/${deg.slug}`}
                      className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 transition hover:-translate-y-0.5 hover:border-[var(--border-strong)] hover:shadow-md"
                    >
                      <div
                        className="absolute inset-x-0 top-0 h-1"
                        style={{ backgroundColor: deg.accentColor }}
                      />
                      <div className="flex items-start gap-4">
                        {deg.emblemPath ? (
                          <img
                            src={deg.emblemPath}
                            alt={deg.title}
                            className="h-20 w-14 shrink-0 rounded-lg border border-[var(--border-subtle)] bg-white object-cover shadow-xs"
                          />
                        ) : (
                          <div
                            className="flex h-20 w-14 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-white"
                            style={{ backgroundColor: deg.accentColor }}
                          >
                            <Compass className="h-6 w-6" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                            {deg.traditionalTitle ?? deg.title}
                          </span>
                          <h4 className="font-display text-lg font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-gold)]">
                            {deg.title}
                          </h4>
                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                            {deg.summary}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-[var(--border-subtle)]">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[var(--text-muted)]">
                            {total} lessons
                          </span>
                          <span className="inline-flex items-center gap-1 font-medium text-[var(--text-primary)]">
                            {done > 0 && (
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                            )}
                            {done}/{total} ({pct}%)
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: deg.accentColor,
                            }}
                          />
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
