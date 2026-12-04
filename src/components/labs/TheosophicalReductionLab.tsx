"use client";

import React, { useMemo, useState } from "react";
import { Calculator, CheckCircle2, XCircle } from "lucide-react";
import {
  DEGREE_ONE_WORKSHEET,
  reduceFrequency,
  type Polarity,
} from "@/lib/theosophical";
import { cn } from "@/lib/utils";

export function TheosophicalReductionLab() {
  const [customInput, setCustomInput] = useState("875");
  const [answers, setAnswers] = useState<Record<string, Polarity>>({});

  const liveResult = useMemo(() => {
    try {
      return reduceFrequency(customInput);
    } catch {
      return null;
    }
  }, [customInput]);

  return (
    <div className="rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 sm:p-7">
      <div className="border-b border-[var(--border-subtle)] pb-4">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--accent-gold)]">
          <Calculator className="h-3.5 w-3.5" /> Interactive Worksheet · First Temple Degree No. 3
        </span>
        <h3 className="font-display mt-1 text-2xl font-semibold text-[var(--text-primary)]">
          Pythagorean Polarity &amp; Theosophical Reduction
        </h3>
        <p className="text-xs text-[var(--text-secondary)]">
          Even final reduction (with 9 = 0) indicates <strong>Positive</strong> polarity; odd indicates <strong>Negative</strong> polarity.
        </p>
      </div>

      {/* Live Sandbox Calculator */}
      <div className="mt-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
        <label className="block text-xs font-semibold text-[var(--text-secondary)]">
          Test Any Vibratory Frequency
        </label>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <input
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            placeholder="Enter frequency, e.g. 372 or 875"
            className="w-56 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tech text-sm text-[var(--text-primary)]"
          />
          {liveResult && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono-tech text-[var(--text-secondary)]">
                {liveResult.steps
                  .map((s) => `${s.digits.join(" + ")} = ${s.rawSum}`)
                  .join(" → ")}
                {liveResult.steps[liveResult.steps.length - 1].rawSum === 9
                  ? " (9 = 0)"
                  : ""}
              </span>
              <span
                className={cn(
                  "rounded-full px-2.5 py-0.5 font-semibold uppercase tracking-wider",
                  liveResult.polarity === "positive"
                    ? "bg-emerald-500/15 text-emerald-600"
                    : "bg-indigo-500/15 text-indigo-500"
                )}
              >
                {liveResult.polarity} Vibration
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Self-Checking Practical Application Exercises */}
      <div className="mt-5 space-y-2.5">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Practical Application Exercises (Page 29)
        </p>
        {DEGREE_ONE_WORKSHEET.map((item) => {
          const chosen = answers[item.id];
          const computed = reduceFrequency(item.frequency);
          const isCorrect = chosen === item.expectedPolarity;

          return (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3"
            >
              <div>
                <span className="font-mono-tech text-sm font-semibold text-[var(--text-primary)]">
                  {item.displayFrequency}
                </span>
                {item.isExample && (
                  <span className="ml-2 text-xs text-[var(--text-muted)]">
                    (Example: 2 + 1 + 9 = 12 → 1 + 2 = 3 → Negative)
                  </span>
                )}
                {chosen && (
                  <span className="ml-3 font-mono-tech text-xs text-[var(--text-secondary)]">
                    → {computed.steps.map((s) => s.rawSum).join(" → ")} (
                    {computed.finalDigit})
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {(["positive", "negative"] as Polarity[]).map((pol) => (
                  <button
                    key={pol}
                    type="button"
                    onClick={() =>
                      setAnswers((prev) => ({ ...prev, [item.id]: pol }))
                    }
                    className={cn(
                      "rounded-lg border px-3 py-1 text-xs font-medium capitalize transition",
                      chosen === pol
                        ? "border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-canvas)]"
                        : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                    )}
                  >
                    {pol}
                  </button>
                ))}
                {chosen &&
                  (isCorrect ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <XCircle className="h-4 w-4 text-rose-500" />
                  ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
