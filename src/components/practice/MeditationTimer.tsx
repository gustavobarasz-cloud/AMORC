"use client";

import React, { useEffect, useState } from "react";
import { Pause, Play, RotateCcw, Volume2, Wind } from "lucide-react";
import { playSanctumBell } from "@/lib/audio";
import { cn } from "@/lib/utils";

const PRESETS = [5, 10, 15, 20, 30];

export function MeditationTimer() {
  const [minutes, setMinutes] = useState(10);
  const [secondsLeft, setSecondsLeft] = useState(600);
  const [running, setRunning] = useState(false);
  const [breathingMode, setBreathingMode] = useState<"neutral" | "four_fold">("neutral");
  const [bellEnabled, setBellEnabled] = useState(true);
  const [elapsedBreathTick, setElapsedBreathTick] = useState(0);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setElapsedBreathTick((t) => t + 1);
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          if (bellEnabled) playSanctumBell();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, bellEnabled]);

  const selectPreset = (m: number) => {
    setRunning(false);
    setMinutes(m);
    setSecondsLeft(m * 60);
    setElapsedBreathTick(0);
  };

  const toggleStart = () => {
    if (!running && secondsLeft === minutes * 60 && bellEnabled) {
      playSanctumBell();
    }
    setRunning((r) => !r);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  // Breathing phase guidance
  const phaseIndex = elapsedBreathTick % 16;
  const breathLabel =
    breathingMode === "neutral"
      ? phaseIndex % 8 < 4
        ? "Inhale calmly through the nose..."
        : "Exhale gently and relax..."
      : phaseIndex < 4
        ? "Inhale deeply (4s)"
        : phaseIndex < 8
          ? "Hold breath gently (4s)"
          : phaseIndex < 12
            ? "Exhale slowly (4s)"
            : "Rest in stillness (4s)";

  return (
    <div className="rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-gold)]">
            Sanctum &amp; Council of Solace Timer
          </span>
          <h2 className="font-display mt-1 text-2xl font-semibold text-[var(--text-primary)]">
            Guided Meditation &amp; Attunement
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setBreathingMode((m) => (m === "neutral" ? "four_fold" : "neutral"))
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)]"
          >
            <Wind className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
            {breathingMode === "neutral" ? "Neutral Breathing" : "4-4-4-4 Cadence"}
          </button>
          <button
            type="button"
            onClick={() => setBellEnabled((b) => !b)}
            className={cn(
              "inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-medium",
              bellEnabled
                ? "border-[var(--accent-gold)] bg-[var(--highlight-gold)] text-[var(--text-primary)]"
                : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)]"
            )}
          >
            <Volume2 className="h-3.5 w-3.5" />
            Bell {bellEnabled ? "On" : "Off"}
          </button>
        </div>
      </div>

      <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-10 px-4">
        <div className="font-mono-tech text-5xl font-semibold tracking-wider text-[var(--text-primary)] sm:text-6xl">
          {mm}:{ss}
        </div>
        <p className="mt-3 text-sm italic text-[var(--accent-primary)]">
          {running ? breathLabel : "Prepare your posture, soften your gaze, and begin."}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          {PRESETS.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => selectPreset(m)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-medium transition",
                minutes === m
                  ? "bg-[var(--text-primary)] text-[var(--bg-canvas)]"
                  : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
              )}
            >
              {m}m
            </button>
          ))}
        </div>

        <div className="mt-6 flex items-center gap-3">
          <button
            type="button"
            onClick={toggleStart}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90"
          >
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {running ? "Pause" : "Begin Sanctum Period"}
          </button>
          <button
            type="button"
            onClick={() => selectPreset(minutes)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-medium text-[var(--text-secondary)]"
          >
            <RotateCcw className="h-4 w-4" /> Reset
          </button>
        </div>
      </div>
    </div>
  );
}
