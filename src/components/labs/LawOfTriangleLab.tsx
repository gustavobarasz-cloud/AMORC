"use client";

import React, { useState } from "react";
import { Triangle } from "lucide-react";
import { cn } from "@/lib/utils";

interface TriadPreset {
  id: string;
  name: string;
  pointA: string;
  pointB: string;
  apexC: string;
  reference: string;
  explanation: string;
}

const TRIADS: TriadPreset[] = [
  {
    id: "vital",
    name: "Cosmic Creation of Life",
    pointA: "Spirit (Negative Pole · Matter)",
    pointB: "Soul (Positive Pole · Spiritual)",
    apexC: "Incarnate Living Being",
    reference: "Atrium 1 No. 1 & No. 14",
    explanation:
      "When the predominantly negative polarity of Spirit fuses with the predominantly positive polarity of Soul, conscious terrestrial life manifests.",
  },
  {
    id: "lights",
    name: "Trinity of Lights",
    pointA: "Light (Fiat Lux · Wisdom)",
    pointB: "Life (Cosmic Evolution)",
    apexC: "Love (Cohesive Attraction)",
    reference: "Degree 2 Initiation",
    explanation:
      "Symbolized by the white triangle on the Sanctum floor: Light illuminates, Life evolves, and Love unites the Universal Temple.",
  },
  {
    id: "mental",
    name: "Mental Creation",
    pointA: "Clear Thought / Blueprint",
    pointB: "Sincere Emotion / Desire",
    apexC: "Cosmic Impression & Manifestation",
    reference: "Atrium 1 No. 11 & No. 14",
    explanation:
      "Objective intention united with emotional conviction forms a living triad capable of impressing the subconscious and Cosmic.",
  },
  {
    id: "magnetism",
    name: "Universal Polarity",
    pointA: "Positive Polarity (Active)",
    pointB: "Negative Polarity (Receptive)",
    apexC: "Dynamic Equilibrium",
    reference: "Degree 1 No. 3 & Atrium 2",
    explanation:
      "Neither pole is 'good' or 'evil'; harmony arises when both complementary forces meet in balanced proportion.",
  },
];

export function LawOfTriangleLab() {
  const [preset, setPreset] = useState<TriadPreset>(TRIADS[0]);
  const [poleA, setPoleA] = useState(70);
  const [poleB, setPoleB] = useState(70);

  const harmonyRatio = Math.round(
    100 - Math.abs(poleA - poleB) * 0.9 - Math.max(0, 40 - Math.min(poleA, poleB)) * 0.6
  );
  const clampedHarmony = Math.max(10, Math.min(100, harmonyRatio));

  return (
    <div className="rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 sm:p-7">
      <div className="border-b border-[var(--border-subtle)] pb-4">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-teal-600">
          <Triangle className="h-3.5 w-3.5" /> Interactive Lab · Atrium 1 No. 14 &amp; Degree 9 No. 7
        </span>
        <h3 className="font-display mt-1 text-2xl font-semibold text-[var(--text-primary)]">
          The Law of the Triangle Explorer
        </h3>
        <p className="text-xs text-[var(--text-secondary)]">
          Observe how two complementary polarities (Point 1 &amp; Point 2) unite to manifest a perfected third point (Point 3).
        </p>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {TRIADS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setPreset(t)}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-xs font-medium transition",
              preset.id === t.id
                ? "bg-[var(--text-primary)] text-[var(--bg-canvas)]"
                : "border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]"
            )}
          >
            {t.name}
          </button>
        ))}
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-12 lg:items-center">
        {/* Interactive Triangle Diagram */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[#0E1117] p-4 lg:col-span-6">
          <svg viewBox="0 0 360 270" className="mx-auto h-64 w-full">
            <defs>
              <radialGradient id="apexGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#C9A45C" stopOpacity={clampedHarmony / 110} />
                <stop offset="100%" stopColor="#C9A45C" stopOpacity="0" />
              </radialGradient>
            </defs>

            <circle cx="180" cy="48" r="52" fill="url(#apexGlow)" />

            <polygon
              points="180,48 64,218 296,218"
              fill="rgba(15, 118, 110, 0.14)"
              stroke="#C9A45C"
              strokeWidth="2.2"
            />

            {/* Nodes */}
            <circle cx="64" cy="218" r={8 + poleA * 0.08} fill="#1D4ED8" stroke="#fff" strokeWidth="1.5" />
            <circle cx="296" cy="218" r={8 + poleB * 0.08} fill="#0F766E" stroke="#fff" strokeWidth="1.5" />
            <circle cx="180" cy="48" r={9 + clampedHarmony * 0.1} fill="#C9A45C" stroke="#fff" strokeWidth="2" />

            <text x="180" y="24" textAnchor="middle" fill="#FDE68A" fontSize="11" fontWeight="bold">
              {preset.apexC}
            </text>
            <text x="20" y="246" textAnchor="start" fill="#93C5FD" fontSize="10">
              1. {preset.pointA.split(" (")[0]} ({poleA}%)
            </text>
            <text x="340" y="246" textAnchor="end" fill="#5EEAD4" fontSize="10">
              2. {preset.pointB.split(" (")[0]} ({poleB}%)
            </text>
          </svg>
        </div>

        {/* Controls & Explanation */}
        <div className="space-y-4 lg:col-span-6">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-gold)]">
              {preset.reference}
            </span>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-primary)]">
              {preset.explanation}
            </p>
          </div>

          <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
            <div>
              <div className="flex justify-between text-xs font-medium">
                <span>Point 1: {preset.pointA}</span>
                <span className="font-mono-tech">{poleA}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                value={poleA}
                onChange={(e) => setPoleA(Number(e.target.value))}
                className="mt-1 w-full accent-blue-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium">
                <span>Point 2: {preset.pointB}</span>
                <span className="font-mono-tech">{poleB}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                value={poleB}
                onChange={(e) => setPoleB(Number(e.target.value))}
                className="mt-1 w-full accent-teal-600"
              />
            </div>

            <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-2.5 text-xs">
              <span className="font-medium text-[var(--text-secondary)]">
                Point 3 Manifestation Harmony
              </span>
              <span className="font-mono-tech font-bold text-[var(--accent-gold)]">
                {clampedHarmony}% ({clampedHarmony >= 80 ? "Balanced Triad" : "Adjust Polarities"})
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
