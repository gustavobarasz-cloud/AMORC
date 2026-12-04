"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronUp, Flame, Volume2, Check } from "lucide-react";
import { playSanctumBell } from "@/lib/audio";
import { cn } from "@/lib/utils";

const PRELUDE_STEPS = [
  "Wash your hands as a token of physical purification, and dry them well.",
  "Drink a glass of cold water to symbolize mental clarity and receptivity.",
  "Enter your sanctum, sit quietly, and meditate for a few moments.",
  "Stand facing East and make the Rosicrucian Sign.",
  "Light the two sanctum altar candles, beginning with the one on the left.",
];

export function RitualPreludeDrawer() {
  const [open, setOpen] = useState(false);
  const [checked, setChecked] = useState<Record<number, boolean>>({});

  const toggle = (idx: number) =>
    setChecked((prev) => ({ ...prev, [idx]: !prev[idx] }));

  return (
    <div className="mb-8 overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5">
        <button
          type="button"
          onClick={() => setOpen((p) => !p)}
          className="flex flex-1 items-center gap-2.5 text-left"
        >
          <Flame className="h-4 w-4 text-[var(--accent-gold)]" />
          <span className="font-display text-base font-semibold text-[var(--text-primary)]">
            Sanctum Period Ritual &amp; Invocations
          </span>
          <span className="hidden text-xs text-[var(--text-muted)] sm:inline">
            (Optional preparation checklist)
          </span>
          {open ? (
            <ChevronUp className="ml-auto h-4 w-4 text-[var(--text-muted)]" />
          ) : (
            <ChevronDown className="ml-auto h-4 w-4 text-[var(--text-muted)]" />
          )}
        </button>

        <button
          type="button"
          onClick={() => playSanctumBell()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent-gold)] hover:text-[var(--text-primary)]"
          title="Sound Sanctum Bell"
        >
          <Volume2 className="h-3.5 w-3.5 text-[var(--accent-gold)]" />
          Bell
        </button>
      </div>

      {open && (
        <div className="space-y-4 border-t border-[var(--border-subtle)] px-4 py-4 sm:px-5">
          <div className="space-y-2">
            {PRELUDE_STEPS.map((step, i) => {
              const isDone = Boolean(checked[i]);
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => toggle(i)}
                  className={cn(
                    "flex w-full items-start gap-2.5 rounded-xl px-2.5 py-1.5 text-left text-xs transition",
                    isDone
                      ? "bg-[var(--bg-subtle)]/60 text-[var(--text-muted)] line-through"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border",
                      isDone
                        ? "border-emerald-600 bg-emerald-600 text-white"
                        : "border-[var(--border-strong)]"
                    )}
                  >
                    {isDone && <Check className="h-3 w-3" />}
                  </span>
                  <span>{step}</span>
                </button>
              );
            })}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-gold)]">
                Opening Invocation
              </p>
              <p className="font-serif-reading mt-1.5 italic text-xs leading-relaxed text-[var(--text-primary)]">
                &ldquo;May this period of study and meditation place me in harmony with the Cosmic and with all my fratres and sorores on the entire surface of Earth. May it also make me receptive to the lessons and inspirations of the present hour. So Mote It Be!&rdquo;
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
                Closing Invocation
              </p>
              <p className="font-serif-reading mt-1.5 italic text-xs leading-relaxed text-[var(--text-primary)]">
                &ldquo;May the Cosmic sanctify this period of study and meditation. May peace reign over the entire surface of Earth and within each being. So Mote It Be!&rdquo;
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
