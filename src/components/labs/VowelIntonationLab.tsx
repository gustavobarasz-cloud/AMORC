"use client";

import React, { useEffect, useRef, useState } from "react";
import { Play, Sparkles, Volume2 } from "lucide-react";
import { playVowelHarmonic } from "@/lib/audio";
import { cn } from "@/lib/utils";

interface VowelProfile {
  sound: string;
  pronunciation: string;
  degreeRef: string;
  center: string;
  color: string;
  petals: number;
  notes: string;
}

const VOWEL_PROFILES: VowelProfile[] = [
  { sound: "OM", pronunciation: "Oh-mmm", degreeRef: "Atrium 2 No. 14 · Degree 7 No. 24", center: "Universal / Pituitary", color: "#4338CA", petals: 12, notes: "The primordial Cosmic harmony sound; induces deep peace, inner equilibrium, and universal attunement." },
  { sound: "AUM", pronunciation: "Ah-oo-mmm", degreeRef: "Degree 7 No. 24", center: "Solar Plexus → Crown", color: "#6D28D9", petals: 10, notes: "Tri-part mystical intonation bridging physical, mental, and spiritual planes." },
  { sound: "RA", pronunciation: "Rah", degreeRef: "Degree 7 No. 19", center: "Solar Plexus & Vitality", color: "#EA580C", petals: 8, notes: "Solar creative vitality; stimulates warmth, optimism, and vital force circulation." },
  { sound: "MA", pronunciation: "Mah", degreeRef: "Degree 7 No. 19", center: "Heart / Magnetic", color: "#DB2777", petals: 6, notes: "Receptive, nurturing resonance harmonizing emotional calm and magnetic equilibrium." },
  { sound: "MAR", pronunciation: "Mah-rr", degreeRef: "Degree 7 No. 20", center: "Throat / Expression", color: "#0D9488", petals: 9, notes: "Strengthens subtle projection and clarity of inner impressions." },
  { sound: "THA", pronunciation: "Thah", degreeRef: "Degree 7 No. 20", center: "Adrenal / Pineal bridge", color: "#0284C7", petals: 7, notes: "Used in compound intonations to elevate awareness beyond objective boundaries." },
  { sound: "EH", pronunciation: "Eh (as in 'met')", degreeRef: "Degree 7 No. 21", center: "Solar & Digestive Plexus", color: "#D97706", petals: 5, notes: "Awakens subtle psychic sensitivity and inner balance." },
  { sound: "MEH", pronunciation: "Meh", degreeRef: "Degree 7 No. 21", center: "Heart & Lungs", color: "#059669", petals: 8, notes: "Soft harmonic vowel supporting serenity and magnetic healing." },
  { sound: "EHM", pronunciation: "Eh-mmm", degreeRef: "Degree 7 No. 22", center: "Throat / Pituitary", color: "#2563EB", petals: 11, notes: "Draws vibration upward toward the cranial psychic centers." },
  { sound: "EHR", pronunciation: "Ehr", degreeRef: "Degree 7 No. 22", center: "Brow / Perception", color: "#4F46E5", petals: 9, notes: "Clarifies psychic perception and receptive intuition." },
  { sound: "THO", pronunciation: "Thoh", degreeRef: "Degree 7 No. 23", center: "Pineal / Crown", color: "#7C3AED", petals: 12, notes: "Deep contemplative intonation opening spiritual receptivity." },
  { sound: "KHEI", pronunciation: "Khey", degreeRef: "Degree 7 No. 23", center: "Upper Cranial Centers", color: "#9333EA", petals: 14, notes: "Subtle vibratory key associated with inner illumination." },
  { sound: "RA-MA", pronunciation: "Rah — Mah", degreeRef: "Degree 7 No. 20", center: "Solar & Heart Balance", color: "#E11D48", petals: 10, notes: "Unites active Solar (RA) and receptive Lunar/Magnetic (MA) polarities." },
  { sound: "MA-THA-OM", pronunciation: "Mah — Thah — Ohmm", degreeRef: "Degree 9 No. 27 · Degree 10 No. 3", center: "Ascending Cosmic Attunement", color: "#C9A45C", petals: 16, notes: "Intoned on a long exhalation while visualizing spiraling upward into Cosmic Consciousness." },
];

export function VowelIntonationLab() {
  const [selected, setSelected] = useState<VowelProfile>(VOWEL_PROFILES[0]);
  const [resonating, setResonating] = useState(false);
  const [phaseLabel, setPhaseLabel] = useState("Select a vowel sound and press Intone");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let t = 0;

    const render = () => {
      t += resonating ? 0.065 : 0.015;
      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;

      ctx.clearRect(0, 0, w, h);

      // Background subtle mandala
      const rings = 4;
      for (let r = 1; r <= rings; r++) {
        const baseR = r * 26 + (resonating ? Math.sin(t * 2 + r) * 6 : 0);
        ctx.strokeStyle = selected.color;
        ctx.globalAlpha = resonating ? 0.55 - r * 0.09 : 0.25 - r * 0.04;
        ctx.lineWidth = resonating ? 2.2 : 1.2;
        ctx.beginPath();

        const steps = 120;
        const petals = selected.petals;
        const amp = resonating ? 7 + r * 2 : 3;
        for (let i = 0; i <= steps; i++) {
          const angle = (i / steps) * Math.PI * 2;
          const rad = baseR + Math.sin(angle * petals + t * (r % 2 === 0 ? 1 : -1)) * amp;
          const x = cx + Math.cos(angle) * rad;
          const y = cy + Math.sin(angle) * rad;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
      }

      // Center resonance core
      ctx.globalAlpha = resonating ? 0.9 : 0.45;
      ctx.fillStyle = selected.color;
      ctx.beginPath();
      ctx.arc(cx, cy, resonating ? 12 + Math.sin(t * 4) * 3 : 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [selected, resonating]);

  const handleIntone = () => {
    setResonating(true);
    setPhaseLabel(`Intoning ${selected.sound} (${selected.pronunciation}) — feel the acoustic resonance...`);
    playVowelHarmonic(selected.sound, 4.4, 0.22);
    setTimeout(() => {
      setResonating(false);
      setPhaseLabel("Rest in silence and observe any inner impressions.");
    }, 4500);
  };

  return (
    <div className="rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 sm:p-7">
      <div className="border-b border-[var(--border-subtle)] pb-4">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-violet-600">
          <Volume2 className="h-3.5 w-3.5" /> Interactive Lab · Vowel Sounds &amp; Cymatics
        </span>
        <h3 className="font-display mt-1 text-2xl font-semibold text-[var(--text-primary)]">
          Rosicrucian Vowel Intonation Studio
        </h3>
        <p className="text-xs text-[var(--text-secondary)]">
          Explore all 14 traditional vowel sounds across Atrium 2, Degree 7, and Degree 10 with synthesized harmonic resonance &amp; sacred-geometry cymatics.
        </p>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {VOWEL_PROFILES.map((v) => {
              const active = selected.sound === v.sound;
              return (
                <button
                  key={v.sound}
                  type="button"
                  onClick={() => {
                    setSelected(v);
                    setPhaseLabel(`Ready to intone ${v.sound}`);
                  }}
                  className={cn(
                    "rounded-xl border px-2.5 py-2 text-center transition",
                    active
                      ? "border-[var(--accent-gold)] bg-[var(--bg-elevated)] font-semibold text-[var(--text-primary)] shadow-sm ring-1 ring-[var(--accent-gold)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]/70 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
                  )}
                >
                  <span className="font-mono-tech block text-xs font-bold">{v.sound}</span>
                  <span className="block truncate text-[10px] text-[var(--text-muted)]">
                    {v.pronunciation}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-tech text-lg font-bold text-[var(--text-primary)]">
                {selected.sound}
              </span>
              <span className="rounded-full bg-[var(--bg-surface)] px-2.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)]">
                {selected.degreeRef}
              </span>
            </div>
            <p className="mt-1 text-xs font-medium text-[var(--accent-primary)]">
              Focus: {selected.center} · Pronunciation: &ldquo;{selected.pronunciation}&rdquo;
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
              {selected.notes}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 lg:col-span-6">
          <canvas ref={canvasRef} width={300} height={240} className="h-56 w-full max-w-[300px]" />
          <p className="mt-2 text-center text-xs italic text-[var(--text-secondary)]">
            {phaseLabel}
          </p>
          <button
            type="button"
            onClick={handleIntone}
            disabled={resonating}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[var(--text-primary)] px-6 py-2.5 text-sm font-medium text-[var(--bg-canvas)] transition hover:opacity-90 disabled:opacity-60"
          >
            {resonating ? (
              <Sparkles className="h-4 w-4 animate-pulse" />
            ) : (
              <Play className="h-4 w-4" />
            )}
            {resonating ? "Resonating..." : `Intone & Listen (${selected.sound})`}
          </button>
        </div>
      </div>
    </div>
  );
}
