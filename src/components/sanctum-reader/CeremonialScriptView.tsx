"use client";

import React, { useState } from "react";
import { Check, CheckCircle2, ClipboardCopy, Flame, Send } from "lucide-react";
import { getVaultDb } from "@/lib/client-db";
import { DiagramLightbox } from "./DiagramLightbox";
import { cn } from "@/lib/utils";

export interface CeremonialBlock {
  id: string;
  part: string;
  blockType: string;
  headingText: string | null;
  contentMd: string;
  assetPath: string | null;
}

export function CeremonialScriptView({
  degreeSlug,
  degreeTitle,
  blocks,
}: {
  degreeSlug: string;
  degreeTitle: string;
  blocks: CeremonialBlock[];
}) {
  const [prepChecked, setPrepChecked] = useState<Record<string, boolean>>({});
  const [sanctumType, setSanctumType] = useState<"permanent" | "temporary">("permanent");
  const [performedAt, setPerformedAt] = useState(
    new Date().toISOString().slice(0, 16)
  );
  const [impressionsMd, setImpressionsMd] = useState("");
  const [savedNotice, setSavedNotice] = useState(false);
  const [copied, setCopied] = useState(false);

  const preliminaryBlocks = blocks.filter((b) => b.part === "preliminary");
  const floorplanBlocks = preliminaryBlocks.filter((b) => b.blockType === "diagram");
  const prepTextBlocks = preliminaryBlocks.filter((b) => b.blockType !== "diagram");

  const ritualBlocks = blocks.filter((b) => b.part === "ritual");
  const wordsBlocks = blocks.filter((b) => b.part === "words_of_illumined");
  const otherBlocks = blocks.filter(
    (b) => !["preliminary", "ritual", "words_of_illumined", "concurrence", "story_of_light"].includes(b.part)
  );

  const saveReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!impressionsMd.trim()) return;
    await getVaultDb().initiationReports.put({
      id: `init-${degreeSlug}-${Date.now()}`,
      degreeSlug,
      degreeTitle,
      performedAt,
      sanctumType,
      impressionsMd: impressionsMd.trim(),
      createdAt: new Date().toISOString(),
    });
    setSavedNotice(true);
    setImpressionsMd("");
    setTimeout(() => setSavedNotice(false), 3500);
  };

  const copyForEmail = () => {
    const text = `AMORC ${degreeTitle} Initiation Report\nDate/Time: ${performedAt}\nSanctum: ${sanctumType}\n\nImpressions:\n${impressionsMd}`;
    void navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-10">
      {/* Preliminary Instructions & Sanctum Floorplan */}
      {(prepTextBlocks.length > 0 || floorplanBlocks.length > 0) && (
        <section className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 sm:p-6">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent-gold)]">
            <Flame className="h-4 w-4" /> Preliminary Sanctum Preparation
          </div>
          <div className="mt-4 grid gap-6 lg:grid-cols-12">
            <div className="space-y-2.5 lg:col-span-7">
              {prepTextBlocks.map((b) => {
                if (b.blockType === "heading") {
                  return (
                    <h3
                      key={b.id}
                      className="font-display pt-2 text-lg font-semibold text-[var(--text-primary)]"
                    >
                      {b.contentMd}
                    </h3>
                  );
                }
                const done = Boolean(prepChecked[b.id]);
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() =>
                      setPrepChecked((prev) => ({ ...prev, [b.id]: !prev[b.id] }))
                    }
                    className={cn(
                      "flex w-full items-start gap-2.5 rounded-xl border border-transparent p-2.5 text-left text-sm transition",
                      done
                        ? "bg-[var(--bg-subtle)]/60 text-[var(--text-muted)] line-through"
                        : "bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--border-subtle)]"
                    )}
                  >
                    <span
                      className={cn(
                        "mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded border",
                        done
                          ? "border-emerald-600 bg-emerald-600 text-white"
                          : "border-[var(--border-strong)]"
                      )}
                    >
                      {done && <Check className="h-3 w-3" />}
                    </span>
                    <span className="font-serif-reading leading-relaxed">{b.contentMd}</span>
                  </button>
                );
              })}
            </div>
            {floorplanBlocks.length > 0 && (
              <div className="lg:col-span-5">
                {floorplanBlocks.map((fb) =>
                  fb.assetPath ? (
                    <DiagramLightbox
                      key={fb.id}
                      src={fb.assetPath}
                      alt="Sanctum Ritual Floorplan"
                      caption="Sanctum Orientation & Movement Diagram"
                    />
                  ) : null
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Remaining introductory teaching */}
      {otherBlocks.length > 0 && (
        <section className="space-y-4">
          {otherBlocks.map((b) =>
            b.blockType === "heading" ? (
              <h2 key={b.id} className="font-display pt-3 text-2xl font-semibold text-[var(--text-primary)]">
                {b.contentMd}
              </h2>
            ) : b.blockType === "diagram" && b.assetPath ? (
              <DiagramLightbox key={b.id} src={b.assetPath} alt={b.headingText || "Diagram"} />
            ) : (
              <p key={b.id} className="font-serif-reading leading-relaxed text-[var(--text-primary)]">
                {b.contentMd}
              </p>
            )
          )}
        </section>
      )}

      {/* Guided Ritual Script */}
      {ritualBlocks.length > 0 && (
        <section className="space-y-4">
          <div className="border-b border-[var(--border-subtle)] pb-2">
            <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
              Ceremonial Ritual Script
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Read slowly in your quiet Sanctum, alternating between the Class Master&rsquo;s voice and your Candidate actions.
            </p>
          </div>

          <div className="space-y-3">
            {ritualBlocks.map((b) => {
              if (b.blockType === "ritual_master") {
                return (
                  <div
                    key={b.id}
                    className="rounded-2xl border-l-4 border-[var(--accent-gold)] bg-[var(--bg-surface)] p-4 sm:p-5"
                  >
                    <span className="text-[11px] font-bold uppercase tracking-widest text-[var(--accent-gold)]">
                      Class Master
                    </span>
                    <p className="font-serif-reading mt-1.5 whitespace-pre-line leading-relaxed text-[var(--text-primary)]">
                      {b.contentMd}
                    </p>
                  </div>
                );
              }
              if (b.blockType === "ritual_candidate") {
                return (
                  <div
                    key={b.id}
                    className="ml-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 sm:ml-8"
                  >
                    <span className="text-[11px] font-bold uppercase tracking-widest text-[var(--accent-primary)]">
                      Candidate Action
                    </span>
                    <p className="mt-1 text-sm italic leading-relaxed text-[var(--text-secondary)]">
                      {b.contentMd}
                    </p>
                  </div>
                );
              }
              if (b.blockType === "ritual_invocation" || b.blockType === "blockquote") {
                return (
                  <blockquote
                    key={b.id}
                    className="mx-2 rounded-2xl border border-[var(--accent-gold)]/40 bg-[var(--highlight-gold)]/30 p-5 text-center font-serif-reading italic leading-relaxed text-[var(--text-primary)]"
                  >
                    {b.contentMd}
                  </blockquote>
                );
              }
              return (
                <p
                  key={b.id}
                  className="font-serif-reading whitespace-pre-line leading-relaxed text-[var(--text-primary)]"
                >
                  {b.contentMd}
                </p>
              );
            })}
          </div>
        </section>
      )}

      {/* Words of the Illumined */}
      {wordsBlocks.length > 0 && (
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <h2 className="font-display text-center text-2xl font-semibold text-[var(--text-primary)]">
            Words of the Illumined
          </h2>
          <div className="mt-4 space-y-3">
            {wordsBlocks.map((b) => (
              <p
                key={b.id}
                className={cn(
                  "font-serif-reading whitespace-pre-line leading-relaxed text-[var(--text-primary)]",
                  b.blockType === "verse" && "text-center italic"
                )}
              >
                {b.contentMd}
              </p>
            ))}
          </div>
        </section>
      )}

      {/* Interactive Initiation Report Logger */}
      <section className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
              Record Your Initiation Report
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Saved privately to your Living Study Notebook (and easy to copy if emailing your Grand Lodge report).
            </p>
          </div>
          {savedNotice && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-600">
              <CheckCircle2 className="h-3.5 w-3.5" /> Saved to Notebook
            </span>
          )}
        </div>

        <form onSubmit={saveReport} className="mt-4 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Day &amp; Time Performed
              </label>
              <input
                type="datetime-local"
                value={performedAt}
                onChange={(e) => setPerformedAt(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Sanctum Arrangement
              </label>
              <select
                value={sanctumType}
                onChange={(e) =>
                  setSanctumType(e.target.value as "permanent" | "temporary")
                }
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]"
              >
                <option value="permanent">Permanent Consecrated Sanctum</option>
                <option value="temporary">Temporary Sanctum</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Impressions &amp; Observations
            </label>
            <textarea
              rows={4}
              value={impressionsMd}
              onChange={(e) => setImpressionsMd(e.target.value)}
              placeholder="Write your impressions, inner perceptions, symbols, or peace experienced during the ceremony..."
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            />
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--text-primary)] px-4 py-2 text-sm font-medium text-[var(--bg-canvas)] hover:opacity-90"
            >
              <Send className="h-4 w-4" /> Save Report to Notebook
            </button>
            <button
              type="button"
              onClick={copyForEmail}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <ClipboardCopy className="h-4 w-4" />
              {copied ? "Copied!" : "Copy Text for Lodge Email"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
