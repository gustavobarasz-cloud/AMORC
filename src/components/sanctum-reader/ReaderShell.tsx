"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Highlighter,
  Minus,
  NotebookPen,
  Plus,
  Quote,
  Sparkles,
} from "lucide-react";
import { getVaultDb, type HighlightColor } from "@/lib/client-db";
import { useSanctumPreferences } from "@/components/layout/ThemeProvider";
import { GlossaryHighlighter, type GlossaryConcept } from "./GlossaryHighlighter";
import { DiagramLightbox } from "./DiagramLightbox";
import { RitualPreludeDrawer } from "./RitualPreludeDrawer";
import { CeremonialScriptView } from "./CeremonialScriptView";
import { TimeCapsuleDrawer } from "./TimeCapsuleDrawer";
import { CosmicKeyboardLab } from "@/components/labs/CosmicKeyboardLab";
import { WaveVibrationLab } from "@/components/labs/WaveVibrationLab";
import { TheosophicalReductionLab } from "@/components/labs/TheosophicalReductionLab";
import { cn } from "@/lib/utils";

export interface ReaderProps {
  lesson: {
    id: string;
    slug: string;
    archetype: string;
    numberLabel: string;
    title: string;
    subtitle: string | null;
    greeting: string | null;
    signoff: string | null;
    emblemNote: string | null;
    wordCount: number;
    estimatedMinutes: number;
    gdriveFileId: string;
    interactiveLabSlug: string | null;
  };
  degree: {
    slug: string;
    title: string;
    traditionalTitle: string | null;
    accentColor: string;
  } | null;
  sourceFilename: string | null;
  blocks: {
    id: string;
    part: string;
    blockType: string;
    headingText: string | null;
    contentMd: string;
    assetPath: string | null;
  }[];
  concurrences: {
    id: string;
    kind: string;
    authorName: string;
    authorEra: string | null;
    introText: string;
    quoteText: string;
  }[];
  summaryCards: {
    id: string;
    orderIndex: number;
    principleText: string;
  }[];
  concepts: {
    slug: string;
    term: string;
    category: string;
  }[];
  glossary: GlossaryConcept[];
  prevLesson: { slug: string; title: string; numberLabel: string } | null;
  nextLesson: { slug: string; title: string; numberLabel: string } | null;
}

export function ReaderShell({
  lesson,
  degree,
  sourceFilename,
  blocks,
  concurrences,
  summaryCards,
  concepts,
  glossary,
  prevLesson,
  nextLesson,
}: ReaderProps) {
  const { prefs, setFontSize } = useSanctumPreferences();
  const [scrollPct, setScrollPct] = useState(0);
  const [notebookOpen, setNotebookOpen] = useState(false);
  const [selectionState, setSelectionState] = useState<{
    text: string;
    blockId: string;
    note: string;
  } | null>(null);
  const articleRef = useRef<HTMLDivElement>(null);

  const progressRecord = useLiveQuery(
    async () => {
      try {
        return await getVaultDb().lessonProgress.get(lesson.slug);
      } catch {
        return undefined;
      }
    },
    [lesson.slug]
  );

  const highlights = useLiveQuery(
    async () => {
      try {
        return await getVaultDb()
          .highlights.where("lessonSlug")
          .equals(lesson.slug)
          .toArray();
      } catch {
        return [];
      }
    },
    [lesson.slug],
    []
  );

  const reflectionsCount = useLiveQuery(
    async () => {
      try {
        return await getVaultDb()
          .reflections.where("lessonSlug")
          .equals(lesson.slug)
          .count();
      } catch {
        return 0;
      }
    },
    [lesson.slug],
    0
  );

  // Mark lesson as in_progress on mount if unread
  useEffect(() => {
    const touch = async () => {
      try {
        const db = getVaultDb();
        const existing = await db.lessonProgress.get(lesson.slug);
        if (!existing) {
          await db.lessonProgress.put({
            lessonSlug: lesson.slug,
            status: "in_progress",
            lastReadAt: new Date().toISOString(),
            scrollPercent: 0,
            readCount: 1,
          });
        } else {
          await db.lessonProgress.update(lesson.slug, {
            lastReadAt: new Date().toISOString(),
          });
        }
      } catch {
        // ignore
      }
    };
    void touch();
  }, [lesson.slug]);

  useEffect(() => {
    const onScroll = () => {
      const docEl = document.documentElement;
      const total = docEl.scrollHeight - window.innerHeight;
      if (total > 0) {
        setScrollPct(Math.min(100, Math.max(0, Math.round((window.scrollY / total) * 100))));
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toggleCompleted = async () => {
    const db = getVaultDb();
    const isCurrentlyDone = progressRecord?.status === "completed";
    const now = new Date().toISOString();
    await db.lessonProgress.put({
      lessonSlug: lesson.slug,
      status: isCurrentlyDone ? "in_progress" : "completed",
      lastReadAt: now,
      completedAt: isCurrentlyDone ? undefined : now,
      scrollPercent: scrollPct,
      readCount: (progressRecord?.readCount ?? 0) + (isCurrentlyDone ? 0 : 1),
    });
  };

  const handleMouseUp = () => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed) return;
    const text = sel.toString().trim();
    if (text.length < 8 || text.length > 600) return;
    const anchorEl =
      sel.anchorNode instanceof Element
        ? sel.anchorNode
        : sel.anchorNode?.parentElement;
    const blockEl = anchorEl?.closest("[data-block-id]");
    const blockId = blockEl?.getAttribute("data-block-id") ?? "general";
    setSelectionState({ text, blockId, note: "" });
  };

  const saveHighlight = async (color: HighlightColor) => {
    if (!selectionState) return;
    const now = new Date().toISOString();
    await getVaultDb().highlights.put({
      id: `hl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      lessonSlug: lesson.slug,
      lessonTitle: lesson.title,
      degreeSlug: degree?.slug ?? "mandami",
      blockId: selectionState.blockId,
      quotedText: selectionState.text,
      color,
      note: selectionState.note.trim() || undefined,
      createdAt: now,
      updatedAt: now,
    });
    setSelectionState(null);
    window.getSelection()?.removeAllRanges();
  };

  const accent = degree?.accentColor ?? "#0F766E";
  const isCompleted = progressRecord?.status === "completed";
  const isInitiation = lesson.archetype === "initiation";
  const isManifesto = lesson.archetype === "manifesto";
  const isFragment = lesson.archetype === "fragment";

  // Separate structural blocks
  const teachingBlocks = blocks.filter(
    (b) => !["concurrence", "story_of_light", "summary", "emblem_note"].includes(b.part)
  );
  const practicalBlocks = teachingBlocks.filter((b) => b.part === "practical_app");
  const coreTeachingBlocks = teachingBlocks.filter((b) => b.part !== "practical_app");

  return (
    <div
      style={{ "--degree-accent": accent } as React.CSSProperties}
      className="pb-20"
    >
      {/* Sticky Top Reader Toolbar */}
      <div className="sticky top-16 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/95 backdrop-blur-md">
        <div
          className="h-0.5 transition-all duration-150"
          style={{ width: `${scrollPct}%`, backgroundColor: accent }}
        />
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-2 min-w-0">
            {degree && (
              <Link
                href={`/curriculum/${degree.slug}`}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{degree.title}</span>
              </Link>
            )}
            <span className="truncate text-xs text-[var(--text-muted)]">
              {lesson.numberLabel}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Font size stepper */}
            <div className="hidden items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1 sm:flex">
              <button
                type="button"
                onClick={() => setFontSize(Math.max(15, prefs.fontSize - 1))}
                className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                aria-label="Decrease font size"
              >
                <Minus className="h-3 w-3" />
              </button>
              <span className="px-1.5 font-mono-tech text-[11px] text-[var(--text-secondary)]">
                {prefs.fontSize}px
              </span>
              <button
                type="button"
                onClick={() => setFontSize(Math.min(24, prefs.fontSize + 1))}
                className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                aria-label="Increase font size"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setNotebookOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-gold)]"
            >
              <NotebookPen className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
              <span>Notes</span>
              {reflectionsCount > 0 && (
                <span className="rounded-full bg-[var(--accent-gold)] px-1.5 text-[10px] text-white">
                  {reflectionsCount}
                </span>
              )}
            </button>

            <a
              href={`https://drive.google.com/file/d/${lesson.gdriveFileId}/view`}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] sm:inline-flex"
              title={sourceFilename ?? "Open Original PDF on Google Drive"}
            >
              <ExternalLink className="h-3.5 w-3.5" />
              PDF
            </a>

            <button
              type="button"
              onClick={() => void toggleCompleted()}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition",
                isCompleted
                  ? "bg-emerald-600 text-white"
                  : "bg-[var(--text-primary)] text-[var(--bg-canvas)] hover:opacity-90"
              )}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{isCompleted ? "Completed" : "Mark Complete"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Reading Column */}
      <article
        ref={articleRef}
        onMouseUp={handleMouseUp}
        className="mx-auto max-w-3xl px-4 pt-8 sm:px-6"
      >
        {/* Archetype Header */}
        <header
          className={cn(
            "mb-8 rounded-3xl border p-6 sm:p-8",
            isFragment
              ? "border-indigo-400/40 bg-indigo-950/10"
              : isManifesto
                ? "border-amber-700/40 bg-amber-950/5"
                : "border-[var(--border-subtle)] bg-[var(--bg-surface)]"
          )}
        >
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="rounded-full px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-white"
              style={{ backgroundColor: accent }}
            >
              {degree?.title ?? "AMORC"}
            </span>
            <span className="font-mono-tech text-xs text-[var(--text-muted)]">
              {lesson.numberLabel}
            </span>
            <span className="text-xs text-[var(--text-muted)]">
              · ~{lesson.estimatedMinutes} min
            </span>
          </div>

          <h1 className="font-display mt-3 text-3xl font-semibold leading-tight text-[var(--text-primary)] sm:text-4xl">
            {lesson.title}
          </h1>

          {isManifesto && (
            <p className="mt-2 text-xs text-[var(--text-secondary)]">
              Rosicrucian International Research Council (I.R.C.) · Rose-Croix University International
            </p>
          )}
          {isFragment && (
            <p className="mt-2 text-xs italic text-[var(--text-secondary)]">
              Wisdom of the Masters — Mystical Archive Fragment (Ninth Degree)
            </p>
          )}

          {concepts.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {concepts.slice(0, 6).map((c) => (
                <Link
                  key={c.slug}
                  href={`/graph?concept=${c.slug}`}
                  className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-0.5 text-[11px] text-[var(--text-secondary)] hover:border-[var(--accent-gold)]"
                >
                  {c.term}
                </Link>
              ))}
            </div>
          )}
        </header>

        {/* Highlight Popover */}
        {selectionState && (
          <div className="mb-6 rounded-2xl border border-[var(--accent-gold)] bg-[var(--bg-elevated)] p-4 shadow-lg">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-gold)]">
                <Highlighter className="h-3.5 w-3.5" /> Save Highlight &amp; Margin Note
              </span>
              <button
                type="button"
                onClick={() => setSelectionState(null)}
                className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                Cancel
              </button>
            </div>
            <p className="mt-2 line-clamp-2 border-l-2 border-[var(--accent-gold)] pl-2.5 text-xs italic text-[var(--text-secondary)]">
              &ldquo;{selectionState.text}&rdquo;
            </p>
            <input
              value={selectionState.note}
              onChange={(e) =>
                setSelectionState((prev) =>
                  prev ? { ...prev, note: e.target.value } : null
                )
              }
              placeholder="Optional margin note..."
              className="mt-2.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
            />
            <div className="mt-2.5 flex items-center gap-2">
              <span className="text-[11px] text-[var(--text-muted)]">Color:</span>
              {(["gold", "teal", "violet", "rose"] as HighlightColor[]).map((col) => (
                <button
                  key={col}
                  type="button"
                  onClick={() => void saveHighlight(col)}
                  className="rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-medium capitalize text-[var(--text-primary)] hover:border-[var(--border-strong)]"
                  style={{
                    backgroundColor:
                      col === "gold"
                        ? "var(--highlight-gold)"
                        : col === "teal"
                          ? "var(--highlight-teal)"
                          : col === "violet"
                            ? "var(--highlight-violet)"
                            : "var(--highlight-rose)",
                  }}
                >
                  {col}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Ritual Prelude Drawer (for weekly monographs / studies) */}
        {!isInitiation && <RitualPreludeDrawer />}

        {/* Stitched Concurrence / Story of Light */}
        {concurrences.map((conc) => (
          <section
            key={conc.id}
            className="mb-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6"
          >
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent-gold)]">
              <Quote className="h-3.5 w-3.5" />
              {conc.kind === "story_of_light" ? "The Story of Light" : "Concurrence"}
            </div>
            {conc.introText && (
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {conc.introText}
              </p>
            )}
            <blockquote
              style={{ fontSize: `${prefs.fontSize}px`, lineHeight: prefs.lineHeight }}
              className="font-serif-reading mt-3 whitespace-pre-line border-l-2 border-[var(--accent-gold)] pl-4 italic text-[var(--text-primary)]"
            >
              {conc.quoteText}
            </blockquote>
            <p className="mt-3 text-right text-xs font-semibold tracking-wide text-[var(--text-secondary)]">
              — {conc.authorName}
              {conc.authorEra ? ` (${conc.authorEra})` : ""}
            </p>
          </section>
        ))}

        {/* Body Content */}
        {isInitiation ? (
          <CeremonialScriptView
            degreeSlug={degree?.slug ?? "degree-1"}
            degreeTitle={degree?.title ?? "Temple Degree"}
            blocks={blocks}
          />
        ) : (
          <div
            style={{ fontSize: `${prefs.fontSize}px`, lineHeight: prefs.lineHeight }}
            className="font-serif-reading space-y-5 text-[var(--text-primary)]"
          >
            {lesson.greeting && (
              <p className="italic text-[var(--text-secondary)]">{lesson.greeting}</p>
            )}

            {coreTeachingBlocks.map((b) => {
              const blockHighlights = highlights.filter((h) => h.blockId === b.id);

              if (b.blockType === "heading") {
                return (
                  <h2
                    key={b.id}
                    data-block-id={b.id}
                    className="font-display pt-4 text-2xl font-semibold tracking-tight text-[var(--text-primary)]"
                  >
                    {b.contentMd}
                  </h2>
                );
              }
              if (b.blockType === "diagram" && b.assetPath) {
                return (
                  <DiagramLightbox
                    key={b.id}
                    src={b.assetPath}
                    alt={b.headingText ?? "Monograph diagram"}
                    caption={b.headingText ?? undefined}
                  />
                );
              }
              if (b.blockType === "experiment") {
                return (
                  <div
                    key={b.id}
                    data-block-id={b.id}
                    className="my-6 rounded-2xl border border-[var(--accent-primary)]/40 bg-[var(--bg-surface)] p-5 font-sans"
                  >
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
                      <Sparkles className="h-4 w-4" /> {b.headingText ?? "Experiment"}
                    </div>
                    <p className="font-serif-reading mt-2.5 whitespace-pre-line text-base leading-relaxed text-[var(--text-primary)]">
                      <GlossaryHighlighter
                        text={b.contentMd}
                        glossary={glossary}
                        highlightsForBlock={blockHighlights}
                      />
                    </p>
                  </div>
                );
              }
              if (b.blockType === "blockquote" || b.blockType === "verse") {
                return (
                  <blockquote
                    key={b.id}
                    data-block-id={b.id}
                    className={cn(
                      "my-4 whitespace-pre-line border-l-2 border-[var(--border-strong)] pl-4 italic text-[var(--text-secondary)]",
                      b.blockType === "verse" && "border-l-0 text-center"
                    )}
                  >
                    {b.contentMd}
                  </blockquote>
                );
              }

              return (
                <p
                  key={b.id}
                  data-block-id={b.id}
                  className="whitespace-pre-line"
                >
                  <GlossaryHighlighter
                    text={b.contentMd}
                    glossary={glossary}
                    highlightsForBlock={blockHighlights}
                  />
                </p>
              );
            })}

            {lesson.signoff && (
              <div className="pt-4 text-right text-base italic text-[var(--text-secondary)] whitespace-pre-line">
                {lesson.signoff}
              </div>
            )}

            {/* Embedded Interactive Labs for Degree 1 Nos. 2 & 3 */}
            {lesson.interactiveLabSlug === "wave-vibration" && (
              <div className="my-8 font-sans">
                <WaveVibrationLab />
              </div>
            )}
            {lesson.interactiveLabSlug === "cosmic-keyboard" && (
              <div className="my-8 space-y-8 font-sans">
                <CosmicKeyboardLab />
                <TheosophicalReductionLab />
              </div>
            )}

            {/* Practical Application */}
            {practicalBlocks.length > 0 && (
              <section className="mt-10 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 font-sans">
                <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
                      Practical Application
                    </span>
                    <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
                      Applied Study &amp; Experiment
                    </h2>
                  </div>
                  <Link
                    href="/practice"
                    className="text-xs font-medium text-[var(--accent-primary)] hover:underline"
                  >
                    Log in Practice Studio →
                  </Link>
                </div>
                <div
                  style={{ fontSize: `${prefs.fontSize}px`, lineHeight: prefs.lineHeight }}
                  className="font-serif-reading mt-4 space-y-4 text-[var(--text-primary)]"
                >
                  {practicalBlocks.map((pb) =>
                    pb.blockType === "diagram" && pb.assetPath ? (
                      <DiagramLightbox
                        key={pb.id}
                        src={pb.assetPath}
                        alt={pb.headingText ?? "Practical Application Diagram"}
                      />
                    ) : pb.blockType === "heading" ? (
                      <h3 key={pb.id} className="font-display text-xl font-semibold">
                        {pb.contentMd}
                      </h3>
                    ) : (
                      <p key={pb.id} className="whitespace-pre-line">
                        {pb.contentMd}
                      </p>
                    )
                  )}
                </div>
              </section>
            )}
          </div>
        )}

        {/* Emblem Note */}
        {lesson.emblemNote && (
          <div className="mt-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs leading-relaxed text-[var(--text-secondary)]">
            <strong className="text-[var(--text-primary)]">Symbol Note: </strong>
            {lesson.emblemNote.replace(/^NOTE:\s*/i, "")}
          </div>
        )}

        {/* Summary of This Monograph */}
        {summaryCards.length > 0 && (
          <section
            id="summary"
            className="mt-10 rounded-2xl border border-[var(--accent-gold)]/40 bg-[var(--bg-surface)] p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-gold)]">
                  Pre-Sanctum Review
                </span>
                <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
                  Summary of This Monograph
                </h2>
              </div>
              <Link
                href="/practice?tab=review"
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-primary)] hover:underline"
              >
                <BookOpen className="h-3.5 w-3.5" /> Practice in Flashcards
              </Link>
            </div>
            <ul className="mt-4 space-y-3">
              {summaryCards.map((sc) => (
                <li
                  key={sc.id}
                  className="flex items-start gap-3 rounded-xl bg-[var(--bg-elevated)] p-3.5 text-sm leading-relaxed text-[var(--text-primary)]"
                >
                  <span className="font-serif-reading mt-0.5 font-bold text-[var(--accent-gold)]">
                    ¶
                  </span>
                  <span>{sc.principleText}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Saved Highlights on this Lesson */}
        {highlights.length > 0 && (
          <section className="mt-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5">
            <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
              Your Highlights on This Lesson ({highlights.length})
            </h3>
            <div className="mt-3 space-y-2.5">
              {highlights.map((hl) => (
                <div
                  key={hl.id}
                  className="rounded-xl border border-[var(--border-subtle)] p-3 text-xs"
                >
                  <p className="italic text-[var(--text-primary)]">
                    &ldquo;{hl.quotedText}&rdquo;
                  </p>
                  {hl.note && (
                    <p className="mt-1 font-medium text-[var(--text-secondary)]">
                      Note: {hl.note}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Footer Navigation */}
        <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-6">
          {prevLesson ? (
            <Link
              href={`/read/${prevLesson.slug}`}
              className="group flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-left transition hover:border-[var(--border-strong)]"
            >
              <ArrowLeft className="h-4 w-4 text-[var(--text-muted)] group-hover:-translate-x-0.5 transition" />
              <div>
                <span className="block text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  Previous
                </span>
                <span className="font-display text-sm font-semibold text-[var(--text-primary)]">
                  {prevLesson.numberLabel}
                </span>
              </div>
            </Link>
          ) : (
            <div />
          )}

          <button
            type="button"
            onClick={() => void toggleCompleted()}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium transition",
              isCompleted
                ? "bg-emerald-600 text-white"
                : "bg-[var(--text-primary)] text-[var(--bg-canvas)] hover:opacity-90"
            )}
          >
            <CheckCircle2 className="h-4 w-4" />
            {isCompleted ? "Completed" : "Complete & Reflect"}
          </button>

          {nextLesson ? (
            <Link
              href={`/read/${nextLesson.slug}`}
              className="group flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-right transition hover:border-[var(--border-strong)]"
            >
              <div>
                <span className="block text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  Next
                </span>
                <span className="font-display text-sm font-semibold text-[var(--text-primary)]">
                  {nextLesson.numberLabel}
                </span>
              </div>
              <ArrowRight className="h-4 w-4 text-[var(--text-muted)] group-hover:translate-x-0.5 transition" />
            </Link>
          ) : (
            <div />
          )}
        </footer>
      </article>

      <TimeCapsuleDrawer
        open={notebookOpen}
        onClose={() => setNotebookOpen(false)}
        lessonSlug={lesson.slug}
        lessonTitle={lesson.title}
        degreeSlug={degree?.slug ?? "mandami"}
      />
    </div>
  );
}
