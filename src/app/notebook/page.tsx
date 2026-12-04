"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import {
  Clock,
  Download,
  Flame,
  Highlighter,
  NotebookPen,
  Search,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import {
  exportVaultJson,
  getVaultDb,
  importVaultJson,
} from "@/lib/client-db";
import { cn, formatRelativeTime } from "@/lib/utils";

type NotebookTab = "reflections" | "highlights" | "practices" | "initiations";

export default function NotebookPage() {
  const [tab, setTab] = useState<NotebookTab>("reflections");
  const [query, setQuery] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const reflections = useLiveQuery(
    async () => {
      try {
        const rows = await getVaultDb().reflections.toArray();
        return rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      } catch {
        return [];
      }
    },
    [],
    []
  );

  const highlights = useLiveQuery(
    async () => {
      try {
        const rows = await getVaultDb().highlights.toArray();
        return rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      } catch {
        return [];
      }
    },
    [],
    []
  );

  const practiceLogs = useLiveQuery(
    async () => {
      try {
        const rows = await getVaultDb().practiceLogs.toArray();
        return rows.sort((a, b) => b.performedAt.localeCompare(a.performedAt));
      } catch {
        return [];
      }
    },
    [],
    []
  );

  const initiationReports = useLiveQuery(
    async () => {
      try {
        const rows = await getVaultDb().initiationReports.toArray();
        return rows.sort((a, b) => b.performedAt.localeCompare(a.performedAt));
      } catch {
        return [];
      }
    },
    [],
    []
  );

  const qLower = query.trim().toLowerCase();

  const filteredReflections = useMemo(
    () =>
      reflections.filter(
        (r) =>
          !qLower ||
          r.title.toLowerCase().includes(qLower) ||
          r.bodyMd.toLowerCase().includes(qLower) ||
          r.lessonTitle.toLowerCase().includes(qLower) ||
          r.tags.some((t) => t.toLowerCase().includes(qLower))
      ),
    [reflections, qLower]
  );

  const filteredHighlights = useMemo(
    () =>
      highlights.filter(
        (h) =>
          !qLower ||
          h.quotedText.toLowerCase().includes(qLower) ||
          (h.note ?? "").toLowerCase().includes(qLower) ||
          h.lessonTitle.toLowerCase().includes(qLower)
      ),
    [highlights, qLower]
  );

  const filteredPractices = useMemo(
    () =>
      practiceLogs.filter(
        (p) =>
          !qLower ||
          p.practiceTitle.toLowerCase().includes(qLower) ||
          p.observationsMd.toLowerCase().includes(qLower)
      ),
    [practiceLogs, qLower]
  );

  const handleExport = async () => {
    const json = await exportVaultJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `amorc-sanctum-notebook-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg("Vault exported as JSON.");
    setTimeout(() => setStatusMsg(null), 3000);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = await importVaultJson(text, "merge");
      const total = Object.values(res.importedCounts).reduce((a, b) => a + b, 0);
      setStatusMsg(`Imported & merged ${total} records into your local notebook.`);
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : "Import failed.");
    } finally {
      e.target.value = "";
      setTimeout(() => setStatusMsg(null), 4000);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Header + Backup Controls */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent-gold)]">
            Local-First Private Archive
          </span>
          <h1 className="font-display mt-1.5 text-3xl font-semibold text-[var(--text-primary)] sm:text-4xl">
            Living Study Notebook
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[var(--text-secondary)]">
            All highlights, Time Capsule reflections, experiment logs, and initiation reports — stored privately in your browser with 1-click JSON portability.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleExport()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-gold)]"
          >
            <Download className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
            Export JSON Vault
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
          >
            <Upload className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
            Import JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={(e) => void handleImport(e)}
            className="hidden"
          />
        </div>
      </div>

      {statusMsg && (
        <div className="mt-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-600">
          {statusMsg}
        </div>
      )}

      {/* Filter Bar & Tabs */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: "reflections", label: `Reflections (${reflections.length})`, icon: NotebookPen },
            { id: "highlights", label: `Highlights (${highlights.length})`, icon: Highlighter },
            { id: "practices", label: `Practice Logs (${practiceLogs.length})`, icon: Sparkles },
            { id: "initiations", label: `Initiation Reports (${initiationReports.length})`, icon: Flame },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as NotebookTab)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium transition",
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

        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[var(--text-muted)]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter notebook..."
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2 pl-9 pr-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
          />
        </div>
      </div>

      {/* Tab Contents */}
      <div className="mt-6 space-y-4">
        {tab === "reflections" &&
          (filteredReflections.length === 0 ? (
            <EmptyNotebookCard message="Open any monograph in the Sanctum Reader and click 'Notes' to add a dated Time Capsule reflection." />
          ) : (
            filteredReflections.map((r) => (
              <div
                key={r.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Link
                      href={`/read/${r.lessonSlug}`}
                      className="text-xs font-semibold text-[var(--accent-gold)] hover:underline"
                    >
                      {r.lessonTitle}
                    </Link>
                    <h3 className="font-display mt-0.5 text-xl font-semibold text-[var(--text-primary)]">
                      {r.title}
                    </h3>
                    <span className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                      <Clock className="h-3 w-3" />
                      {new Date(r.createdAt).toLocaleString()} · {formatRelativeTime(r.createdAt)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void getVaultDb().reflections.delete(r.id)}
                    className="rounded p-1.5 text-[var(--text-muted)] hover:text-rose-500"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[var(--text-secondary)]">
                  {r.bodyMd}
                </p>
              </div>
            ))
          ))}

        {tab === "highlights" &&
          (filteredHighlights.length === 0 ? (
            <EmptyNotebookCard message="Select any text inside a monograph to highlight passages in Gold, Teal, Violet, or Rose with optional margin notes." />
          ) : (
            filteredHighlights.map((h) => (
              <div
                key={h.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <Link
                    href={`/read/${h.lessonSlug}`}
                    className="text-xs font-semibold text-[var(--accent-primary)] hover:underline"
                  >
                    {h.lessonTitle}
                  </Link>
                  <button
                    type="button"
                    onClick={() => void getVaultDb().highlights.delete(h.id)}
                    className="rounded p-1.5 text-[var(--text-muted)] hover:text-rose-500"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <blockquote className="font-serif-reading mt-2 border-l-2 border-[var(--accent-gold)] pl-3 italic text-base text-[var(--text-primary)]">
                  &ldquo;{h.quotedText}&rdquo;
                </blockquote>
                {h.note && (
                  <p className="mt-2 rounded-xl bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-secondary)]">
                    <strong>Margin Note:</strong> {h.note}
                  </p>
                )}
              </div>
            ))
          ))}

        {tab === "practices" &&
          (filteredPractices.length === 0 ? (
            <EmptyNotebookCard message="Log your meditations, vowel intonations, and home experiments in the Practice Studio." />
          ) : (
            filteredPractices.map((p) => (
              <div
                key={p.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                      {p.practiceTitle}
                    </h3>
                    <p className="text-xs text-[var(--text-muted)]">
                      {new Date(p.performedAt).toLocaleString()} · {p.durationMinutes} min
                      {p.conditions ? ` · ${p.conditions}` : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void getVaultDb().practiceLogs.delete(p.id)}
                    className="rounded p-1.5 text-[var(--text-muted)] hover:text-rose-500"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-2.5 whitespace-pre-line text-sm text-[var(--text-secondary)]">
                  {p.observationsMd}
                </p>
              </div>
            ))
          ))}

        {tab === "initiations" &&
          (initiationReports.length === 0 ? (
            <EmptyNotebookCard message="After performing any Degree Initiation in Guided Ceremonial Mode, record your Initiation Report directly at the bottom of the ceremony." />
          ) : (
            initiationReports.map((ir) => (
              <div
                key={ir.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                      {ir.degreeTitle} Initiation Report
                    </h3>
                    <p className="text-xs text-[var(--text-muted)]">
                      Performed {new Date(ir.performedAt).toLocaleString()} ·{" "}
                      {ir.sanctumType === "permanent" ? "Permanent Sanctum" : "Temporary Sanctum"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void getVaultDb().initiationReports.delete(ir.id)}
                    className="rounded p-1.5 text-[var(--text-muted)] hover:text-rose-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[var(--text-secondary)]">
                  {ir.impressionsMd}
                </p>
              </div>
            ))
          ))}
      </div>
    </div>
  );
}

function EmptyNotebookCard({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-10 text-center text-sm text-[var(--text-secondary)]">
      {message}
    </div>
  );
}
