"use client";

import React, { useEffect, useRef, useState } from "react";
import { Flame, Pause, Play, RotateCcw, Sparkles } from "lucide-react";
import { playSanctumBell } from "@/lib/audio";
import { cn } from "@/lib/utils";

const DURATIONS = [1, 3, 5, 10];

export function CandleGazingLab() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [minutes, setMinutes] = useState(3);
  const [secondsLeft, setSecondsLeft] = useState(180);
  const [running, setRunning] = useState(false);
  const [showAuraRings, setShowAuraRings] = useState(true);
  const [showRoseCross, setShowRoseCross] = useState(false);

  // Timer countdown
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          playSanctumBell(0.28);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  // Organic Canvas Flame & Aura Animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let t = 0;

    const render = () => {
      t += 0.045;
      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const flameBaseY = h * 0.62;

      ctx.fillStyle = "#08090D";
      ctx.fillRect(0, 0, w, h);

      const sway = Math.sin(t * 1.4) * 3.5 + Math.cos(t * 2.7) * 1.5;
      const heightVar = Math.sin(t * 2.1) * 5;

      // Subtle Auric Rings (Atrium 1 No. 8: Perceiving Aura & Colors of Candle Flame)
      if (showAuraRings) {
        const outerGrad = ctx.createRadialGradient(
          cx + sway * 0.4,
          flameBaseY - 42,
          10,
          cx,
          flameBaseY - 40,
          145
        );
        outerGrad.addColorStop(0, "rgba(255, 220, 120, 0.42)");
        outerGrad.addColorStop(0.32, "rgba(245, 158, 11, 0.18)");
        outerGrad.addColorStop(0.65, "rgba(139, 92, 246, 0.08)");
        outerGrad.addColorStop(1, "rgba(8, 9, 13, 0)");
        ctx.fillStyle = outerGrad;
        ctx.beginPath();
        ctx.arc(cx, flameBaseY - 40, 145, 0, Math.PI * 2);
        ctx.fill();
      }

      // Candle Body & Altar Glow
      const waxGrad = ctx.createLinearGradient(cx - 20, flameBaseY + 12, cx + 20, h);
      waxGrad.addColorStop(0, "#F3E8D2");
      waxGrad.addColorStop(0.35, "#D9C7A3");
      waxGrad.addColorStop(1, "#6E5D46");
      ctx.fillStyle = waxGrad;
      ctx.beginPath();
      ctx.roundRect(cx - 18, flameBaseY + 14, 36, h - (flameBaseY + 14), [6, 6, 0, 0]);
      ctx.fill();

      // Wick
      ctx.strokeStyle = "#2A211B";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx, flameBaseY + 14);
      ctx.lineTo(cx + sway * 0.15, flameBaseY + 2);
      ctx.stroke();

      // Outer Amber Flame
      const tipY = flameBaseY - 82 + heightVar;
      const tipX = cx + sway;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx, flameBaseY + 2);
      ctx.bezierCurveTo(cx - 24, flameBaseY - 18, cx - 18, flameBaseY - 56, tipX, tipY);
      ctx.bezierCurveTo(cx + 18, flameBaseY - 56, cx + 24, flameBaseY - 18, cx, flameBaseY + 2);
      const flameGrad = ctx.createRadialGradient(
        cx,
        flameBaseY - 24,
        4,
        cx,
        flameBaseY - 36,
        54
      );
      flameGrad.addColorStop(0, "#FFFFFF");
      flameGrad.addColorStop(0.35, "#FDE047");
      flameGrad.addColorStop(0.75, "#F59E0B");
      flameGrad.addColorStop(1, "rgba(217, 119, 6, 0)");
      ctx.fillStyle = flameGrad;
      ctx.fill();
      ctx.restore();

      // Blue-Violet Inner Base Core
      ctx.beginPath();
      ctx.ellipse(cx, flameBaseY - 8, 6.5, 13, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(59, 130, 246, 0.55)";
      ctx.fill();

      // Optional Flaming Rose Cross Overlay (Atrium 1 No. 8 Practical Application)
      if (showRoseCross) {
        ctx.save();
        ctx.strokeStyle = "rgba(251, 191, 36, 0.55)";
        ctx.lineWidth = 2.5;
        ctx.shadowColor = "rgba(251, 191, 36, 0.8)";
        ctx.shadowBlur = 12;
        const crossCy = flameBaseY - 42;
        // Vertical bar
        ctx.beginPath();
        ctx.moveTo(cx, crossCy - 52);
        ctx.lineTo(cx, crossCy + 52);
        ctx.stroke();
        // Horizontal bar
        ctx.beginPath();
        ctx.moveTo(cx - 38, crossCy - 10);
        ctx.lineTo(cx + 38, crossCy - 10);
        ctx.stroke();
        // Central Rose
        ctx.fillStyle = "rgba(225, 29, 72, 0.82)";
        ctx.beginPath();
        ctx.arc(cx, crossCy - 10, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(254, 240, 138, 0.9)";
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [showAuraRings, showRoseCross]);

  const selectDuration = (m: number) => {
    setRunning(false);
    setMinutes(m);
    setSecondsLeft(m * 60);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-600">
            <Flame className="h-3.5 w-3.5" /> Interactive Lab · Atrium 1 Nos. 7–8
          </span>
          <h3 className="font-display mt-1 text-2xl font-semibold text-[var(--text-primary)]">
            Candle Gazing &amp; Flaming Rose Cross
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Gaze softly at the candle flame to practice concentration, aura perception, and the Flaming Rose Cross visualization.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowAuraRings((v) => !v)}
            className={cn(
              "rounded-xl border px-3 py-1.5 text-xs font-medium transition",
              showAuraRings
                ? "border-amber-500/60 bg-amber-500/15 text-[var(--text-primary)]"
                : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)]"
            )}
          >
            Flame Aura {showAuraRings ? "On" : "Off"}
          </button>
          <button
            type="button"
            onClick={() => setShowRoseCross((v) => !v)}
            className={cn(
              "inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-medium transition",
              showRoseCross
                ? "border-rose-500/60 bg-rose-500/15 text-[var(--text-primary)]"
                : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)]"
            )}
          >
            <Sparkles className="h-3 w-3" /> Rose Cross Overlay
          </button>
        </div>
      </div>

      <div className="mt-5 overflow-hidden rounded-2xl border border-neutral-800 bg-[#08090D] p-3">
        <canvas
          ref={canvasRef}
          width={640}
          height={320}
          className="mx-auto h-72 w-full max-w-xl rounded-xl"
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-3 pt-3 text-white">
          <div className="font-mono-tech text-2xl font-semibold tracking-wider">
            {mm}:{ss}
          </div>
          <div className="flex items-center gap-1.5">
            {DURATIONS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => selectDuration(d)}
                className={cn(
                  "rounded-lg px-2.5 py-1 text-xs font-medium",
                  minutes === d ? "bg-amber-500 text-black" : "bg-white/10 text-neutral-300"
                )}
              >
                {d}m
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (!running && secondsLeft === minutes * 60) playSanctumBell(0.2);
                setRunning((r) => !r);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-1.5 text-xs font-semibold text-black hover:bg-amber-400"
            >
              {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {running ? "Pause" : "Begin Gaze"}
            </button>
            <button
              type="button"
              onClick={() => selectDuration(minutes)}
              className="rounded-xl bg-white/10 p-1.5 text-neutral-300 hover:bg-white/20"
              aria-label="Reset timer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
