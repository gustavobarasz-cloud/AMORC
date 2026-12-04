"use client";

import React, { useEffect, useRef, useState } from "react";
import { Waves } from "lucide-react";

export function WaveVibrationLab() {
  const [frequency, setFrequency] = useState(2.5); // visual cycles
  const [amplitude, setAmplitude] = useState(46); // px height
  const [paused, setPaused] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let phase = 0;

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Equilibrium center line
      ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();

      // Sine wave
      ctx.strokeStyle = "#1D4ED8";
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 2) {
        const y =
          h / 2 -
          amplitude *
            Math.sin((x / w) * frequency * Math.PI * 2 - phase);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Period / Wavelength markers
      const oneWavePx = w / frequency;
      if (oneWavePx < w * 0.9) {
        ctx.strokeStyle = "#C9A45C";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(oneWavePx, 16);
        ctx.lineTo(oneWavePx, h - 16);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      if (!paused) {
        phase += 0.04 * frequency;
      }
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [frequency, amplitude, paused]);

  const periodSec = (1 / frequency).toFixed(3);
  const speedOfLightKm = 300000;
  const wavelengthKm = (speedOfLightKm / (frequency * 1000)).toFixed(1);

  return (
    <div className="rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
            <Waves className="h-3.5 w-3.5" /> Interactive Lab · First Temple Degree No. 2
          </span>
          <h3 className="font-display mt-1 text-2xl font-semibold text-[var(--text-primary)]">
            Wave Motion &amp; Vibration Simulator
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Observe how Frequency (F), Period (T = 1/F), Wavelength (L = C/F), and Amplitude interact in Spirit wave propagation.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)]"
        >
          {paused ? "Resume Wave" : "Pause Wave"}
        </button>
      </div>

      <div className="mt-5 overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-white p-2">
        <canvas ref={canvasRef} width={760} height={190} className="h-44 w-full" />
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-[var(--text-primary)]">Frequency (F)</span>
            <span className="font-mono-tech text-[var(--accent-primary)]">
              {frequency.toFixed(1)} cycles (kHz scale)
            </span>
          </div>
          <input
            type="range"
            min="1"
            max="8"
            step="0.2"
            value={frequency}
            onChange={(e) => setFrequency(Number(e.target.value))}
            className="mt-2 w-full accent-blue-600"
          />
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-[var(--text-primary)]">Amplitude (Wave Height)</span>
            <span className="font-mono-tech text-[var(--accent-gold)]">{amplitude} units</span>
          </div>
          <input
            type="range"
            min="12"
            max="74"
            step="2"
            value={amplitude}
            onChange={(e) => setAmplitude(Number(e.target.value))}
            className="mt-2 w-full accent-amber-600"
          />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3 text-center">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
          <span className="block text-[11px] text-[var(--text-muted)]">Period (T = 1/F)</span>
          <span className="font-mono-tech text-sm font-semibold text-[var(--text-primary)]">
            {periodSec} s
          </span>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
          <span className="block text-[11px] text-[var(--text-muted)]">Wavelength (L = C/F)</span>
          <span className="font-mono-tech text-sm font-semibold text-[var(--text-primary)]">
            {wavelengthKm} km
          </span>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
          <span className="block text-[11px] text-[var(--text-muted)]">Wave State</span>
          <span className="font-mono-tech text-sm font-semibold text-[var(--text-primary)]">
            {frequency >= 5 ? "High Frequency" : "Long Wavelength"}
          </span>
        </div>
      </div>
    </div>
  );
}
