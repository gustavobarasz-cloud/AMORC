"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Eye, Play, Sparkles } from "lucide-react";
import { playVowelHarmonic } from "@/lib/audio";
import { cn } from "@/lib/utils";

interface PsychicCenter {
  id: string;
  name: string;
  anatomy: string;
  y: number;
  color: string;
  vowel: string;
  lessonSlug: string;
  lessonLabel: string;
  summary: string;
}

const PSYCHIC_CENTERS: PsychicCenter[] = [
  {
    id: "pineal",
    name: "Pineal / Crown Center",
    anatomy: "Pineal Gland & Cerebrum",
    y: 52,
    color: "#7C3AED",
    vowel: "THO",
    lessonSlug: "degree-7-seventh-degree-no-2",
    lessonLabel: "Degree 7 No. 2",
    summary: "Highest psychic receptor associated with Cosmic attunement, inspiration, and intuition.",
  },
  {
    id: "pituitary",
    name: "Pituitary / Brow Center",
    anatomy: "Pituitary Gland",
    y: 76,
    color: "#4338CA",
    vowel: "OM",
    lessonSlug: "degree-7-seventh-degree-no-3",
    lessonLabel: "Degree 7 No. 3",
    summary: "Master endocrine regulator and seat of mental visualization and telepathic reception.",
  },
  {
    id: "throat",
    name: "Throat / Thyroid Center",
    anatomy: "Thyroid & Parathyroid",
    y: 112,
    color: "#0284C7",
    vowel: "EHM",
    lessonSlug: "degree-7-seventh-degree-no-17",
    lessonLabel: "Degree 7 No. 17",
    summary: "Resonates directly during vocalized Rosicrucian vowel intonations and creative speech.",
  },
  {
    id: "heart",
    name: "Heart Center",
    anatomy: "Cardiac Plexus & Thymus",
    y: 152,
    color: "#059669",
    vowel: "MEH",
    lessonSlug: "degree-10-psychic-awakening-no-4",
    lessonLabel: "Psychic Awakening No. 4",
    summary: "Center of altruistic love, emotional equilibrium, and Council of Solace compassion.",
  },
  {
    id: "solar-plexus",
    name: "Solar Plexus Center",
    anatomy: "Celiac / Solar Plexus",
    y: 192,
    color: "#D97706",
    vowel: "RA",
    lessonSlug: "degree-10-psychic-awakening-no-2",
    lessonLabel: "Psychic Awakening No. 2",
    summary: "Central 'psychic brain' of the autonomic nervous system, deeply linked to inner perception and vitality.",
  },
  {
    id: "adrenal",
    name: "Adrenal Center",
    anatomy: "Adrenal Glands & Renal Plexus",
    y: 224,
    color: "#EA580C",
    vowel: "THA",
    lessonSlug: "degree-10-psychic-awakening-no-3",
    lessonLabel: "Psychic Awakening No. 3",
    summary: "Governs dynamic energy mobilization, courage, and physical-psychic equilibrium.",
  },
  {
    id: "spleen",
    name: "Vitality / Spleen Center",
    anatomy: "Spleen & Lower Autonomic Network",
    y: 256,
    color: "#DC2626",
    vowel: "MA",
    lessonSlug: "degree-6-sixth-degree-no-2",
    lessonLabel: "Degree 6 Therapeutics",
    summary: "Absorbs and distributes Vital Life Force throughout the blood and cellular organism.",
  },
];

const AURA_COLORS = [
  { color: "#7C3AED", name: "Violet / Indigo", meaning: "High spiritual aspiration, mysticism, and inner contemplation." },
  { color: "#2563EB", name: "Azure Blue", meaning: "Serenity, devotion, truthfulness, and peaceful mind." },
  { color: "#10B981", name: "Emerald Green", meaning: "Healing vitality, sympathy, growth, and harmony." },
  { color: "#EAB308", name: "Golden Yellow", meaning: "Intellectual clarity, optimism, and mental awakening." },
  { color: "#F97316", name: "Warm Orange", meaning: "Vigorous Vital Life Force, enthusiasm, and emotional warmth." },
];

export function PsychicCentersLab() {
  const [selected, setSelected] = useState<PsychicCenter>(PSYCHIC_CENTERS[4]);
  const [showPsychicAura, setShowPsychicAura] = useState(true);
  const [auraColor, setAuraColor] = useState(AURA_COLORS[0]);

  return (
    <div className="rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-purple-600">
            <Eye className="h-3.5 w-3.5" /> Interactive Atlas · Degrees 6, 7 &amp; 10
          </span>
          <h3 className="font-display mt-1 text-2xl font-semibold text-[var(--text-primary)]">
            Psychic Centers &amp; Human Aura Explorer
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Select any psychic center to view its anatomical plexus, associated vowel intonation, and linked monographs.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowPsychicAura((v) => !v)}
          className={cn(
            "rounded-xl border px-3 py-1.5 text-xs font-medium transition",
            showPsychicAura
              ? "border-purple-500/60 bg-purple-500/15 text-[var(--text-primary)]"
              : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)]"
          )}
        >
          Psychic Aura Field {showPsychicAura ? "Visible" : "Hidden"}
        </button>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-12">
        {/* Interactive Body & Aura SVG */}
        <div className="flex items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[#0E1117] p-4 lg:col-span-5">
          <svg viewBox="0 0 240 340" className="h-80 w-auto">
            <defs>
              <radialGradient id="auraGrad" cx="50%" cy="48%" r="50%">
                <stop offset="0%" stopColor={auraColor.color} stopOpacity="0.35" />
                <stop offset="65%" stopColor={selected.color} stopOpacity="0.14" />
                <stop offset="100%" stopColor={auraColor.color} stopOpacity="0" />
              </radialGradient>
            </defs>

            {showPsychicAura && (
              <ellipse cx="120" cy="168" rx="96" ry="152" fill="url(#auraGrad)" />
            )}

            {/* Stylized contemplative human silhouette */}
            <g fill="rgba(230,223,211,0.12)" stroke="rgba(230,223,211,0.35)" strokeWidth="1.3">
              <circle cx="120" cy="64" r="24" />
              <path d="M96 96 C78 102, 70 130, 68 188 L84 190 L92 136 L94 268 L146 268 L148 136 L156 190 L172 188 C170 130, 162 102, 144 96 Z" />
            </g>

            {/* Central Autonomic Axis */}
            <line
              x1="120"
              y1="50"
              x2="120"
              y2="262"
              stroke="rgba(201,164,92,0.45)"
              strokeDasharray="3 3"
              strokeWidth="1.5"
            />

            {/* Clickable Psychic Center Nodes */}
            {PSYCHIC_CENTERS.map((center) => {
              const active = selected.id === center.id;
              return (
                <g
                  key={center.id}
                  onClick={() => setSelected(center)}
                  className="cursor-pointer"
                >
                  {active && (
                    <circle
                      cx="120"
                      cy={center.y}
                      r="16"
                      fill="none"
                      stroke={center.color}
                      strokeWidth="1.8"
                      opacity="0.8"
                    />
                  )}
                  <circle
                    cx="120"
                    cy={center.y}
                    r={active ? 9 : 7}
                    fill={center.color}
                    stroke="#FFFFFF"
                    strokeWidth={active ? 2 : 1}
                  />
                  <text
                    x="136"
                    y={center.y + 3}
                    fill={active ? "#FFFFFF" : "rgba(230,223,211,0.65)"}
                    fontSize="8.5"
                    fontFamily="sans-serif"
                  >
                    {center.name.split(" / ")[0]}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Center Inspector & Aura Colors */}
        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="h-3.5 w-3.5 rounded-full"
                  style={{ backgroundColor: selected.color }}
                />
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {selected.anatomy}
                </span>
              </div>
              <span className="font-mono-tech rounded-full bg-[var(--bg-surface)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent-gold)]">
                Vowel: {selected.vowel}
              </span>
            </div>

            <h4 className="font-display mt-2 text-2xl font-semibold text-[var(--text-primary)]">
              {selected.name}
            </h4>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              {selected.summary}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => playVowelHarmonic(selected.vowel, 3.2, 0.2)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--text-primary)] px-4 py-2 text-xs font-medium text-[var(--bg-canvas)] hover:opacity-90"
              >
                <Play className="h-3.5 w-3.5" /> Play Resonant Vowel ({selected.vowel})
              </button>
              <Link
                href={`/read/${selected.lessonSlug}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
              >
                Study {selected.lessonLabel} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Aura Colors Explorer (Degree 7 No. 14) */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5">
            <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[var(--accent-gold)]">
              <Sparkles className="h-3.5 w-3.5" /> Aura Color Spectrum (Degree 7 No. 14)
            </span>
            <div className="mt-3 flex flex-wrap gap-2">
              {AURA_COLORS.map((ac) => (
                <button
                  key={ac.name}
                  type="button"
                  onClick={() => setAuraColor(ac)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition",
                    auraColor.name === ac.name
                      ? "border-[var(--text-primary)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                      : "border-[var(--border-subtle)] text-[var(--text-secondary)]"
                  )}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: ac.color }}
                  />
                  {ac.name}
                </button>
              ))}
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
              <strong>{auraColor.name}:</strong> {auraColor.meaning}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
