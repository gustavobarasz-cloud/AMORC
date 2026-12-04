"use client";

import React, { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { Clock, Plus, Trash2, X } from "lucide-react";
import { getVaultDb } from "@/lib/client-db";
import { formatRelativeTime } from "@/lib/utils";

export function TimeCapsuleDrawer({
  open,
  onClose,
  lessonSlug,
  lessonTitle,
  degreeSlug,
}: {
  open: boolean;
  onClose: () => void;
  lessonSlug: string;
  lessonTitle: string;
  degreeSlug: string;
}) {
  const [title, setTitle] = useState("");
  const [bodyMd, setBodyMd] = useState("");
  const [tagsRaw, setTagsRaw] = useState("");

  const reflections = useLiveQuery(
    async () => {
      try {
        const rows = await getVaultDb()
          .reflections.where("lessonSlug")
          .equals(lessonSlug)
          .toArray();
        return rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      } catch {
        return [];
      }
    },
    [lessonSlug],
    []
  );

  if (!open) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bodyMd.trim()) return;
    const now = new Date().toISOString();
    const tags = tagsRaw
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    await getVaultDb().reflections.put({
      id: `ref-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      lessonSlug,
      lessonTitle,
      degreeSlug,
      title: title.trim() || "Sanctum Reflection",
      bodyMd: bodyMd.trim(),
      tags,
      createdAt: now,
      updatedAt: now,
    });
    setTitle("");
    setBodyMd("");
    setTagsRaw("");
  };

  const handleDelete = async (id: string) => {
    await getVaultDb().reflections.delete(id);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs" onClick={onClose}>
      <aside
        className="flex h-full w-full max-w-md flex-col border-l border-[var(--border-subtle)] bg-[var(--bg-canvas)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-gold)]">
              Time Capsule Study Notebook
            </span>
            <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
              {lessonTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-surface)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          <form onSubmit={handleSave} className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <p className="text-xs font-medium text-[var(--text-secondary)]">
              Record an observation, question, or inner impression — your past entries stay preserved chronologically when you revisit this monograph years from now.
            </p>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Reflection title (optional)"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            />
            <textarea
              rows={4}
              value={bodyMd}
              onChange={(e) => setBodyMd(e.target.value)}
              placeholder="Write your notes or questions..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            />
            <input
              value={tagsRaw}
              onChange={(e) => setTagsRaw(e.target.value)}
              placeholder="Tags (comma-separated, e.g. spirit, meditation)"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            />
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--text-primary)] py-2 text-sm font-medium text-[var(--bg-canvas)] hover:opacity-90"
            >
              <Plus className="h-4 w-4" /> Save Dated Reflection
            </button>
          </form>

          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Past Reflections ({reflections.length})
            </h4>
            {reflections.length === 0 ? (
              <p className="text-xs italic text-[var(--text-muted)]">
                No reflections recorded for this monograph yet.
              </p>
            ) : (
              reflections.map((ref) => (
                <div
                  key={ref.id}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h5 className="font-display text-base font-semibold text-[var(--text-primary)]">
                        {ref.title}
                      </h5>
                      <span className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                        <Clock className="h-3 w-3" />
                        {new Date(ref.createdAt).toLocaleDateString()} ·{" "}
                        {formatRelativeTime(ref.createdAt)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleDelete(ref.id)}
                      className="rounded p-1 text-[var(--text-muted)] hover:text-rose-500"
                      title="Delete reflection"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[var(--text-secondary)]">
                    {ref.bodyMd}
                  </p>
                  {ref.tags.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {ref.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-[var(--bg-surface)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-muted)]"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
