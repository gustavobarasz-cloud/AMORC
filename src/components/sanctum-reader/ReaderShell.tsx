"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Highlighter,
  Layers,
  ListTree,
  Minus,
  NotebookPen,
  Plus,
  Quote,
  ScrollText,
  Sparkles,
} from "lucide-react";
import { useLiveQuery } from "dexie-react-hooks";
import { getVaultDb, type HighlightColor } from "@/lib/client-db";
import { getLabsForLessonSlug } from "@/lib/labs-registry";
import { useSanctumPreferences } from "@/components/layout/ThemeProvider";
import { GlossaryHighlighter, type GlossaryConcept } from "./GlossaryHighlighter";
import { DiagramLightbox } from "./DiagramLightbox";
import { DiamondRule, Headpiece } from "@/components/art/PlateArt";
import { RitualPreludeDrawer } from "./RitualPreludeDrawer";
import { CeremonialScriptView } from "./CeremonialScriptView";
import { TimeCapsuleDrawer } from "./TimeCapsuleDrawer";
import { SanctumAudioBar, type NarrationChunk } from "./SanctumAudioBar";
import { LessonQuizCard } from "./LessonQuizCard";
import { CosmicKeyboardLab } from "@/components/labs/CosmicKeyboardLab";
import { WaveVibrationLab } from "@/components/labs/WaveVibrationLab";
import { TheosophicalReductionLab } from "@/components/labs/TheosophicalReductionLab";
import { CandleGazingLab } from "@/components/labs/CandleGazingLab";
import { LawOfTriangleLab } from "@/components/labs/LawOfTriangleLab";
import { VowelIntonationLab } from "@/components/labs/VowelIntonationLab";
import { PsychicCentersLab } from "@/components/labs/PsychicCentersLab";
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

function renderLabComponent(slug: string) {
  switch (slug) {
    case "cosmic-keyboard":
      return <CosmicKeyboardLab />;
    case "wave-vibration":
      return <WaveVibrationLab />;
    case "theosophical-reduction":
      return <TheosophicalReductionLab />;
    case "candle-gazing":
      return <CandleGazingLab />;
    case "law-of-triangle":
      return <LawOfTriangleLab />;
    case "vowel-studio":
      return <VowelIntonationLab />;
    case "psychic-centers":
      return <PsychicCentersLab />;
    default:
      return null;
  }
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
  const [readMode, setReadMode] = useState<"scroll" | "cards">("scroll");
  const [cardIndex, setCardIndex] = useState(0);
  const [tldrOpen, setTldrOpen] = useState(false);
  const [activeNarrationBlockId, setActiveNarrationBlockId] = useState<string | null>(null);
  const [selectionState, setSelectionState] = useState<{
    text: string;
    blockId: string;
    note: string;
  } | null>(null);
  const articleRef = useRef<HTMLDivElement>(null);

  const matchedLabs = useMemo(() => {
    const byLesson = getLabsForLessonSlug(lesson.slug);
    if (
      lesson.interactiveLabSlug &&
      !byLesson.some((l) => l.slug === lesson.interactiveLabSlug)
    ) {
      return byLesson;
    }
    return byLesson;
  }, [lesson.slug, lesson.interactiveLabSlug]);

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

  // Auto-scroll actively spoken paragraph into view
  useEffect(() => {
    if (!activeNarrationBlockId) return;
    const el = document.querySelector(`[data-block-id="${activeNarrationBlockId}"]`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [activeNarrationBlockId]);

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

  const teachingBlocks = blocks.filter(
    (b) => !["concurrence", "story_of_light", "summary", "emblem_note"].includes(b.part)
  );
  const practicalBlocks = teachingBlocks.filter((b) => b.part === "practical_app");
  const coreTeachingBlocks = teachingBlocks.filter((b) => b.part !== "practical_app");
  const firstProseBlockId =
    coreTeachingBlocks.find((b) => b.blockType === "paragraph" && /^[A-Za-z]/.test(b.contentMd.trim()) && b.contentMd.trim().length > 80)?.id ?? null;

  // Narration chunks for Listen mode
  const narrationChunks: NarrationChunk[] = useMemo(() => {
    const out: NarrationChunk[] = [];
    for (const c of concurrences) {
      out.push({ blockId: c.id, text: `${c.introText} ${c.quoteText}`.trim() });
    }
    for (const b of coreTeachingBlocks) {
      if (b.blockType !== "diagram" && b.contentMd.trim().length > 0) {
        out.push({ blockId: b.id, text: b.contentMd });
      }
    }
    for (const pb of practicalBlocks) {
      if (pb.blockType !== "diagram" && pb.contentMd.trim().length > 0) {
        out.push({ blockId: pb.id, text: pb.contentMd });
      }
    }
    return out;
  }, [concurrences, coreTeachingBlocks, practicalBlocks]);

  // Build Guided Study Cards (step-by-step chunked experience)
  const studyCards = useMemo(() => {
    type CardStep = {
      id: string;
      label: string;
      kind: "concurrence" | "teaching" | "lab" | "practical" | "summary";
      blocks: typeof coreTeachingBlocks;
      concurrence?: (typeof concurrences)[number];
      labSlug?: string;
    };
    const steps: CardStep[] = [];

    concurrences.forEach((c, idx) => {
      steps.push({
        id: `card-conc-${idx}`,
        label: c.kind === "story_of_light" ? "The Story of Light" : "Concurrence",
        kind: "concurrence",
        blocks: [],
        concurrence: c,
      });
    });

    // Split coreTeachingBlocks on headings or every ~4 blocks
    let currentBucket: typeof coreTeachingBlocks = [];
    let currentTitle = "Core Teaching";
    for (const b of coreTeachingBlocks) {
      if (b.blockType === "heading" && currentBucket.length > 0) {
        steps.push({
          id: `card-t-${steps.length}`,
          label: currentTitle,
          kind: "teaching",
          blocks: currentBucket,
        });
        currentBucket = [];
        currentTitle = b.headingText || b.contentMd;
      } else {
        if (b.blockType === "heading" && currentBucket.length === 0) {
          currentTitle = b.headingText || b.contentMd;
        }
        currentBucket.push(b);
        if (currentBucket.length >= 5) {
          steps.push({
            id: `card-t-${steps.length}`,
            label: currentTitle,
            kind: "teaching",
            blocks: currentBucket,
          });
          currentBucket = [];
        }
      }
    }
    if (currentBucket.length > 0) {
      steps.push({
        id: `card-t-${steps.length}`,
        label: currentTitle,
        kind: "teaching",
        blocks: currentBucket,
      });
    }

    for (const lab of matchedLabs) {
      steps.push({
        id: `card-lab-${lab.slug}`,
        label: `Interactive Lab: ${lab.title}`,
        kind: "lab",
        blocks: [],
        labSlug: lab.slug,
      });
    }

    if (practicalBlocks.length > 0) {
      steps.push({
        id: "card-prac",
        label: "Practical Application",
        kind: "practical",
        blocks: practicalBlocks,
      });
    }

    if (summaryCards.length > 0) {
      steps.push({
        id: "card-sum",
        label: "Summary & Mastery Check",
        kind: "summary",
        blocks: [],
      });
    }

    return steps;
  }, [concurrences, coreTeachingBlocks, matchedLabs, practicalBlocks, summaryCards]);

  useEffect(() => {
    if (readMode !== "cards") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        setCardIndex((i) => Math.min(studyCards.length - 1, i + 1));
      } else if (e.key === "ArrowLeft") {
        setCardIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [readMode, studyCards.length]);

  const activeCard = studyCards[Math.min(cardIndex, Math.max(0, studyCards.length - 1))] ?? null;

  return (
    <div
      style={{ "--degree-accent": accent } as React.CSSProperties}
      className="pb-20"
    >
      {/* Sticky Top Reader Toolbar */}
      <div className="sticky top-16 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/95 backdrop-blur-md">
        <div
          className="h-0.5 transition-all duration-150"
          style={{
            width:
              readMode === "cards" && studyCards.length > 0
                ? `${Math.round(((cardIndex + 1) / studyCards.length) * 100)}%`
                : `${scrollPct}%`,
            backgroundColor: accent,
          }}
        />
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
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
            {/* Scroll vs Guided Cards Mode */}
            {!isInitiation && studyCards.length > 1 && (
              <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
                <button
                  type="button"
                  onClick={() => setReadMode("scroll")}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition",
                    readMode === "scroll"
                      ? "bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-xs"
                      : "text-[var(--text-muted)]"
                  )}
                  title="Continuous editorial scroll"
                >
                  <ScrollText className="h-3 w-3" />
                  <span className="hidden md:inline">Scroll</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCardIndex(0);
                    setReadMode("cards");
                  }}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition",
                    readMode === "cards"
                      ? "bg-[var(--bg-elevated)] text-[var(--accent-gold)] shadow-xs"
                      : "text-[var(--text-muted)]"
                  )}
                  title="Step-by-step Guided Study Cards"
                >
                  <Layers className="h-3 w-3" />
                  <span className="hidden md:inline">Cards</span>
                </button>
              </div>
            )}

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
              <span>{isCompleted ? "Completed" : "Complete"}</span>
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
            "mb-6 rounded-3xl border p-6 sm:p-8",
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

          <Headpiece className="mt-5" />
          <div className="mt-4 text-center font-fraktur text-xl text-[var(--rubric)]">{lesson.numberLabel}</div>
          <h1 className="font-display mt-2 text-center text-3xl leading-tight text-[var(--text-primary)] [text-wrap:balance] sm:text-4xl">
            {lesson.title}
          </h1>
          <DiamondRule className="mx-auto mt-5 max-w-xs" />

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

        {/* Audio & Soundscape Bar */}
        {!isInitiation && (
          <SanctumAudioBar
            chunks={narrationChunks}
            onActiveBlockChange={setActiveNarrationBlockId}
          />
        )}

        {/* Quick TL;DR Key Takeaways Drawer */}
        {!isInitiation && summaryCards.length > 0 && (
          <div className="mb-6 overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
            <button
              type="button"
              onClick={() => setTldrOpen((o) => !o)}
              className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface)]"
            >
              <span className="inline-flex items-center gap-2">
                <ListTree className="h-4 w-4 text-[var(--accent-primary)]" />
                Lesson At-a-Glance ({summaryCards.length} Core Principles)
              </span>
              {tldrOpen ? (
                <ChevronUp className="h-4 w-4 text-[var(--text-muted)]" />
              ) : (
                <ChevronDown className="h-4 w-4 text-[var(--text-muted)]" />
              )}
            </button>
            {tldrOpen && (
              <ul className="space-y-2 border-t border-[var(--border-subtle)] px-4 py-3.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                {summaryCards.slice(0, 5).map((sc) => (
                  <li key={sc.id} className="flex items-start gap-2">
                    <span className="font-bold text-[var(--accent-gold)]">•</span>
                    <span>{sc.principleText}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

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

        {/* Ritual Prelude Drawer */}
        {!isInitiation && <RitualPreludeDrawer />}

        {/* MODE A: Ceremonial Initiation */}
        {isInitiation ? (
          <>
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
                <blockquote className="font-serif-reading mt-3 whitespace-pre-line border-l-2 border-[var(--accent-gold)] pl-4 italic text-[var(--text-primary)]">
                  {conc.quoteText}
                </blockquote>
                <p className="mt-3 text-right text-xs font-semibold text-[var(--text-secondary)]">
                  — {conc.authorName}
                  {conc.authorEra ? ` (${conc.authorEra})` : ""}
                </p>
              </section>
            ))}
            <CeremonialScriptView
              degreeSlug={degree?.slug ?? "degree-1"}
              degreeTitle={degree?.title ?? "Temple Degree"}
              blocks={blocks}
            />
          </>
        ) : readMode === "cards" && activeCard ? (
          /* MODE B: Guided Step-by-Step Cards Mode */
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
              <span className="font-semibold uppercase tracking-wider text-[var(--accent-gold)]">
                Step {cardIndex + 1} of {studyCards.length} · {activeCard.label}
              </span>
              <div className="flex gap-1">
                {studyCards.map((st, idx) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setCardIndex(idx)}
                    aria-label={`Step ${idx + 1}`}
                    className={cn(
                      "h-2 rounded-full transition-all",
                      idx === cardIndex
                        ? "w-6 bg-[var(--accent-gold)]"
                        : "w-2 bg-[var(--border-strong)] hover:bg-[var(--text-muted)]"
                    )}
                  />
                ))}
              </div>
            </div>

            <div className="min-h-[340px] rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-6 sm:p-8 shadow-sm">
              {activeCard.kind === "concurrence" && activeCard.concurrence && (
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--accent-gold)]">
                    <Quote className="h-3.5 w-3.5" /> {activeCard.label}
                  </span>
                  {activeCard.concurrence.introText && (
                    <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {activeCard.concurrence.introText}
                    </p>
                  )}
                  <blockquote
                    style={{ fontSize: `${prefs.fontSize}px`, lineHeight: prefs.lineHeight }}
                    className="font-serif-reading mt-4 whitespace-pre-line border-l-2 border-[var(--accent-gold)] pl-4 italic text-[var(--text-primary)]"
                  >
                    {activeCard.concurrence.quoteText}
                  </blockquote>
                  <p className="mt-3 text-right text-xs font-semibold text-[var(--text-secondary)]">
                    — {activeCard.concurrence.authorName}
                  </p>
                </div>
              )}

              {(activeCard.kind === "teaching" || activeCard.kind === "practical") && (
                <div
                  style={{ fontSize: `${prefs.fontSize}px`, lineHeight: prefs.lineHeight }}
                  className="font-serif-reading space-y-4 text-[var(--text-primary)]"
                >
                  {activeCard.blocks.map((b) =>
                    b.blockType === "heading" ? (
                      <h2 key={b.id} className="font-display text-2xl font-semibold">
                        {b.contentMd}
                      </h2>
                    ) : b.blockType === "diagram" && b.assetPath ? (
                      <DiagramLightbox
                        key={b.id}
                        src={b.assetPath}
                        alt={b.headingText ?? "Diagram"}
                      />
                    ) : (
                      <p key={b.id} className="whitespace-pre-line">
                        <GlossaryHighlighter text={b.contentMd} glossary={glossary} />
                      </p>
                    )
                  )}
                </div>
              )}

              {activeCard.kind === "lab" && activeCard.labSlug && (
                <div className="font-sans">{renderLabComponent(activeCard.labSlug)}</div>
              )}

              {activeCard.kind === "summary" && (
                <div className="space-y-5 font-sans">
                  <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
                    Summary of This Monograph
                  </h2>
                  <ul className="space-y-2.5">
                    {summaryCards.map((sc) => (
                      <li
                        key={sc.id}
                        className="flex items-start gap-2.5 rounded-xl bg-[var(--bg-surface)] p-3 text-sm text-[var(--text-primary)]"
                      >
                        <span className="font-bold text-[var(--accent-gold)]">¶</span>
                        <span>{sc.principleText}</span>
                      </li>
                    ))}
                  </ul>
                  <LessonQuizCard summaryCards={summaryCards} />
                </div>
              )}
            </div>

            <div className="flex items-center justify-between">
              <button
                type="button"
                disabled={cardIndex === 0}
                onClick={() => setCardIndex((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] disabled:opacity-40"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Previous Card
              </button>
              <span className="text-[11px] text-[var(--text-muted)]">
                Tip: Use ← / → arrow keys
              </span>
              <button
                type="button"
                disabled={cardIndex >= studyCards.length - 1}
                onClick={() =>
                  setCardIndex((i) => Math.min(studyCards.length - 1, i + 1))
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--text-primary)] px-4 py-2 text-xs font-medium text-[var(--bg-canvas)] disabled:opacity-40"
              >
                Next Card <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ) : (
          /* MODE C: Classic Scroll Mode with Audio Highlighting + All Matched Labs + Mastery Quiz */
          <>
            {concurrences.map((conc) => (
              <section
                key={conc.id}
                data-block-id={conc.id}
                className={cn(
                  "mb-8 rounded-2xl border bg-[var(--bg-surface)] p-5 sm:p-6 transition",
                  activeNarrationBlockId === conc.id
                    ? "border-[var(--accent-gold)] ring-2 ring-[var(--accent-gold)]/30"
                    : "border-[var(--border-subtle)]"
                )}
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

            <div
              style={{ fontSize: `${prefs.fontSize}px`, lineHeight: prefs.lineHeight }}
              className="font-serif-reading space-y-5 text-[var(--text-primary)]"
            >
              {lesson.greeting && (
                <p className="italic text-[var(--text-secondary)]">{lesson.greeting}</p>
              )}

              {coreTeachingBlocks.map((b) => {
                const blockHighlights = highlights.filter((h) => h.blockId === b.id);
                const isSpoken = activeNarrationBlockId === b.id;

                if (b.blockType === "heading") {
                  return (
                    <h2
                      key={b.id}
                      data-block-id={b.id}
                      className={cn(
                        "fraktur-band rubric-first font-display pt-4 text-2xl tracking-tight text-[var(--text-primary)]",
                        isSpoken && "rounded-lg bg-[var(--highlight-gold)]/30 px-2"
                      )}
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
                      className={cn(
                        "my-6 rounded-2xl border bg-[var(--bg-surface)] p-5 font-sans transition",
                        isSpoken
                          ? "border-[var(--accent-gold)] ring-2 ring-[var(--accent-gold)]/30"
                          : "border-[var(--accent-primary)]/40"
                      )}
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
                        b.blockType === "verse" && "border-l-0 text-center",
                        isSpoken && "rounded-lg bg-[var(--highlight-gold)]/25 p-2"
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
                    className={cn(
                      "whitespace-pre-line transition rounded-lg",
                      b.id === firstProseBlockId && "illuminated-first",
                      isSpoken &&
                        "border-l-4 border-[var(--accent-gold)] bg-[var(--highlight-gold)]/20 pl-3 py-1"
                    )}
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
              <Headpiece flip className="mt-10 max-w-[240px]" />

              {/* Embedded Interactive Labs */}
              {matchedLabs.length > 0 && (
                <div className="my-8 space-y-8 font-sans">
                  {matchedLabs.map((lab) => (
                    <div key={lab.slug}>{renderLabComponent(lab.slug)}</div>
                  ))}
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
                        <h3 key={pb.id} data-block-id={pb.id} className="font-display text-xl font-semibold">
                          {pb.contentMd}
                        </h3>
                      ) : (
                        <p
                          key={pb.id}
                          data-block-id={pb.id}
                          className={cn(
                            "whitespace-pre-line",
                            activeNarrationBlockId === pb.id &&
                              "rounded-lg border-l-4 border-[var(--accent-gold)] bg-[var(--highlight-gold)]/20 pl-3 py-1"
                          )}
                        >
                          {pb.contentMd}
                        </p>
                      )
                    )}
                  </div>
                </section>
              )}
            </div>

            {/* Summary & Active Recall Check */}
            {summaryCards.length > 0 && (
              <>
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

                <LessonQuizCard summaryCards={summaryCards} />
              </>
            )}
          </>
        )}

        {/* Emblem Note */}
        {lesson.emblemNote && (
          <div className="mt-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs leading-relaxed text-[var(--text-secondary)]">
            <strong className="text-[var(--text-primary)]">Symbol Note: </strong>
            {lesson.emblemNote.replace(/^NOTE:\s*/i, "")}
          </div>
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
