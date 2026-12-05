"use client";

import React from "react";
import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  Flame,
  Sparkles,
} from "lucide-react";
import { getVaultDb } from "@/lib/client-db";
import { getLabsForLessonSlug } from "@/lib/labs-registry";
import { ChamberHero } from "@/components/art/ChamberHero";

export interface DegreePortalLesson {
  id: string;
  slug: string;
  archetype: string;
  numberLabel: string;
  title: string;
  wordCount: number;
  estimatedMinutes: number;
  hasConcurrence: boolean;
  hasPracticalApp: boolean;
  hasSummary: boolean;
  interactiveLabSlug: string | null;
}

export interface DegreePortalProps {
  degree: {
    id: string;
    slug: string;
    title: string;
    traditionalTitle: string | null;
    motto: string | null;
    summary: string;
    emblemPath: string | null;
    emblemNote: string | null;
    accentColor: string;
    sectionName: string;
    practiceCount: number;
    lessons: DegreePortalLesson[];
  };
  libraryLinks?: {
    itemSlug: string;
    itemTitle: string;
    leafNo: number;
    conceptTerm: string;
    excerpt: string;
  }[];
}

const ARCHETYPE_GROUPS: { key: string; label: string; match: (a: string) => boolean }[] = [
  { key: "initiation", label: "Initiation & Threshold", match: (a) => a === "initiation" || a === "ritual_oath" },
  { key: "monographs", label: "Weekly Monographs", match: (a) => a === "monograph" || a === "monograph_bundle" || a === "mandamus" },
  { key: "psychic", label: "Psychic Awakening & Analytical Series", match: (a) => a === "psychic_awakening" || a === "analytical_series" },
  { key: "manifestos", label: "Rosicrucian Manifestos (I.R.C.)", match: (a) => a === "manifesto" },
  { key: "fragments", label: "Wisdom of the Masters — Fragments", match: (a) => a === "fragment" },
  { key: "guides", label: "Guides, Transcripts & Reference", match: (a) => !["initiation", "ritual_oath", "monograph", "monograph_bundle", "mandamus", "psychic_awakening", "analytical_series", "manifesto", "fragment"].includes(a) },
];

export function DegreePortalView({ degree, libraryLinks = [] }: DegreePortalProps) {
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

  const statusMap = new Map(progressRows.map((r) => [r.lessonSlug, r.status]));
  const completedCount = degree.lessons.filter(
    (l) => statusMap.get(l.slug) === "completed"
  ).length;

  return (
    <div
      className="mx-auto max-w-6xl px-4 py-8 sm:px-6"
      style={{ "--degree-accent": degree.accentColor } as React.CSSProperties}
    >
      <Link
        href="/curriculum"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Full Curriculum
      </Link>

      {/* Degree Portal Banner */}
      <div className="mt-4 overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="grid gap-8 p-6 sm:p-8 md:grid-cols-12 md:items-start">
          <div className="md:col-span-5">
            <ChamberHero degreeSlug={degree.slug} emblemPath={degree.emblemPath} emblemAlt={`${degree.title} emblem`} />
          </div>

          <div className="space-y-3 md:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="rounded-full px-3 py-0.5 text-xs font-semibold text-white"
                style={{ backgroundColor: degree.accentColor }}
              >
                {degree.sectionName}
              </span>
              {degree.traditionalTitle && (
                <span className="rounded-full border border-[var(--border-strong)] px-3 py-0.5 text-xs font-medium text-[var(--text-secondary)]">
                  Title: {degree.traditionalTitle}
                </span>
              )}
            </div>

            <h1 className="font-display text-4xl leading-tight text-[var(--text-primary)] sm:text-5xl">
              <span className="text-[var(--rubric)]">{degree.title.charAt(0)}</span>
              {degree.title.slice(1)}
            </h1>
            {degree.motto && (
              <p className="font-serif-reading italic text-base text-[var(--accent-gold)]">
                &ldquo;{degree.motto}&rdquo;
              </p>
            )}
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {degree.summary}
            </p>

            {degree.emblemNote && (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                <span className="font-semibold text-[var(--text-primary)]">Emblem Symbolism: </span>
                {degree.emblemNote.replace(/^NOTE:\s*/i, "")}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5" /> {degree.lessons.length} lessons
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" /> {degree.practiceCount} practices
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text-primary)]">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                {completedCount} / {degree.lessons.length} completed
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Grouped Lessons */}
      <div className="mt-8 space-y-8">
        {ARCHETYPE_GROUPS.map((group) => {
          const items = degree.lessons.filter((l) => group.match(l.archetype));
          if (items.length === 0) return null;

          return (
            <section key={group.key}>
              <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                {group.label}
              </h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {items.map((les) => {
                  const st = statusMap.get(les.slug);
                  return (
                    <Link
                      key={les.id}
                      href={`/read/${les.slug}`}
                      className="group flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 transition hover:border-[var(--border-strong)] hover:shadow-sm"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-tech text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                            {les.numberLabel}
                          </span>
                          <div className="flex items-center gap-1.5">
                            {(les.interactiveLabSlug || getLabsForLessonSlug(les.slug).length > 0) && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--highlight-gold)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-gold)]">
                                <Flame className="h-3 w-3" /> Interactive Lab
                              </span>
                            )}
                            {st === "completed" && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-600">
                                <CheckCircle2 className="h-3 w-3" /> Completed
                              </span>
                            )}
                            {st === "in_progress" && (
                              <span className="rounded-full bg-[var(--highlight-teal)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-primary)]">
                                Reading
                              </span>
                            )}
                          </div>
                        </div>

                        <h3 className="font-display mt-1.5 text-lg font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-gold)]">
                          {les.title}
                        </h3>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-2.5 text-[11px] text-[var(--text-muted)]">
                        <div className="flex items-center gap-3">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" /> ~{les.estimatedMinutes} min
                          </span>
                          {les.hasConcurrence && (
                            <span className="inline-flex items-center gap-1">
                              <FileText className="h-3 w-3" /> Concurrence
                            </span>
                          )}
                          {les.hasPracticalApp && <span>Practical App</span>}
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {libraryLinks.length > 0 && (
        <section className="mt-12 border-t border-[var(--border-subtle)] pt-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="font-fell-sc text-sm tracking-[0.18em] text-[var(--rubric,var(--accent-primary))]">
                From the Historical Library
              </span>
              <h2 className="font-display rubric-first mt-1 text-2xl font-semibold text-[var(--text-primary)]">
                The old texts on this Degree
              </h2>
            </div>
            <Link
              href="/library"
              className="inline-flex min-h-[44px] items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
            >
              Enter the Library <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <ul className="mt-5 space-y-3">
            {libraryLinks.map((l) => (
              <li key={`${l.itemSlug}-${l.leafNo}`}>
                <Link
                  href={`/library/${l.itemSlug}?leaf=${l.leafNo}`}
                  className="group block rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 transition hover:border-[var(--accent-gold)]"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-display text-base text-[var(--text-primary)] group-hover:text-[var(--accent-gold)]">
                      {l.itemTitle}
                    </span>
                    <span className="font-fell-sc text-xs tracking-wider text-[var(--text-muted)]">
                      {l.conceptTerm} · leaf {l.leafNo}
                    </span>
                  </div>
                  <p className="mt-2 font-serif-reading text-sm leading-relaxed text-[var(--text-secondary)]">{l.excerpt}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
