"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, HelpCircle, RotateCcw, XCircle } from "lucide-react";
import { buildActiveRecallQuestions } from "@/lib/quiz";
import { cn } from "@/lib/utils";

export function LessonQuizCard({
  summaryCards,
}: {
  summaryCards: { id: string; principleText: string }[];
}) {
  const questions = useMemo(
    () => buildActiveRecallQuestions(summaryCards, 4),
    [summaryCards]
  );
  const [answers, setAnswers] = useState<Record<string, string>>({});

  if (questions.length === 0) return null;

  const answeredCount = Object.keys(answers).length;
  const correctCount = questions.filter(
    (q) => answers[q.id]?.toLowerCase() === q.answer.toLowerCase()
  ).length;

  return (
    <section className="mt-8 rounded-2xl border border-[var(--accent-primary)]/40 bg-[var(--bg-surface)] p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
            <HelpCircle className="h-3.5 w-3.5" /> Active Recall Mastery Check
          </span>
          <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
            Verify Your Understanding
          </h3>
        </div>
        <div className="flex items-center gap-3">
          {answeredCount > 0 && (
            <span className="font-mono-tech text-xs font-semibold text-[var(--text-primary)]">
              Score: {correctCount}/{questions.length}
            </span>
          )}
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={() => setAnswers({})}
              className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <RotateCcw className="h-3 w-3" /> Reset
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 space-y-4">
        {questions.map((q, idx) => {
          const picked = answers[q.id];
          const isCorrect =
            picked && picked.toLowerCase() === q.answer.toLowerCase();

          return (
            <div
              key={q.id}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4"
            >
              <p className="font-serif-reading text-sm leading-relaxed text-[var(--text-primary)]">
                <span className="mr-1.5 font-mono-tech text-xs font-semibold text-[var(--accent-gold)]">
                  {idx + 1}.
                </span>
                {q.promptBefore}
                <span className="mx-1 inline-block rounded border-b-2 border-[var(--accent-gold)] bg-[var(--bg-surface)] px-2 py-0.5 font-sans text-xs font-semibold text-[var(--accent-gold)]">
                  {picked ? q.answer : "________"}
                </span>
                {q.promptAfter}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                {q.options.map((opt) => {
                  const selected = picked === opt;
                  const right = opt.toLowerCase() === q.answer.toLowerCase();
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={Boolean(picked)}
                      onClick={() =>
                        setAnswers((prev) => ({ ...prev, [q.id]: opt }))
                      }
                      className={cn(
                        "rounded-lg border px-3 py-1.5 text-xs font-medium transition",
                        !picked &&
                          "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-gold)]",
                        picked &&
                          right &&
                          "border-emerald-500 bg-emerald-500/15 text-emerald-600",
                        picked &&
                          selected &&
                          !right &&
                          "border-rose-500 bg-rose-500/15 text-rose-600",
                        picked &&
                          !selected &&
                          !right &&
                          "border-[var(--border-subtle)] opacity-45"
                      )}
                    >
                      {opt}
                    </button>
                  );
                })}

                {picked &&
                  (isCorrect ? (
                    <span className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                      <CheckCircle2 className="h-4 w-4" /> Correct
                    </span>
                  ) : (
                    <span className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-rose-500">
                      <XCircle className="h-4 w-4" /> Answer: {q.answer}
                    </span>
                  ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
