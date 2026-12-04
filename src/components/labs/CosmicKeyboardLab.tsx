"use client";

import React, { useState } from "react";
import { Play, Volume2, Sparkles } from "lucide-react";
import { playPureTone } from "@/lib/audio";
import { cn } from "@/lib/utils";

interface OctaveBand {
  id: string;
  name: string;
  frequencyLabel: string;
  category: "cosmic" | "em" | "sensory" | "matter";
  color: string;
  description: string;
  interactiveType?: "musical_scale" | "color_spectrum";
}

const COSMIC_KEYBOARD_BANDS: OctaveBand[] = [
  {
    id: "spirit-energy",
    name: "SPIRIT ENERGY (Essence)",
    frequencyLabel: "Innumerable",
    category: "cosmic",
    color: "#C9A45C",
    description: "The indivisible, infinite universal energy at the origin of all material and immaterial manifestation.",
  },
  {
    id: "cosmic-rays",
    name: "Cosmic Rays",
    frequencyLabel: "10²⁴+ Hz",
    category: "cosmic",
    color: "#4338CA",
    description: "Highest-frequency radiations descending from interstellar space and supernovae.",
  },
  {
    id: "gamma-rays",
    name: "Gamma Rays",
    frequencyLabel: "10²⁰ – 10²⁴ Hz",
    category: "em",
    color: "#6D28D9",
    description: "Extremely penetrating subatomic electromagnetic vibrations.",
  },
  {
    id: "x-rays",
    name: "X-Rays",
    frequencyLabel: "10¹⁷ – 10²⁰ Hz",
    category: "em",
    color: "#7E22CE",
    description: "High-frequency waves revealing hidden internal structures.",
  },
  {
    id: "ultraviolet",
    name: "Ultraviolet",
    frequencyLabel: "10¹⁵ – 10¹⁷ Hz",
    category: "em",
    color: "#9333EA",
    description: "Invisible solar radiation just beyond violet light.",
  },
  {
    id: "visible-light",
    name: "Visible Light (7-Color Spectrum)",
    frequencyLabel: "~10¹⁴ Hz",
    category: "sensory",
    color: "#0EA5E9",
    description: "The narrow electromagnetic band perceptible to the human eye: Violet, Indigo, Blue, Green, Yellow, Orange, Red.",
    interactiveType: "color_spectrum",
  },
  {
    id: "infrared",
    name: "Infrared",
    frequencyLabel: "10¹² – 10¹⁴ Hz",
    category: "em",
    color: "#DC2626",
    description: "Radiant vibrations immediately below visible red light.",
  },
  {
    id: "heat",
    name: "Heat",
    frequencyLabel: "10¹¹ – 10¹² Hz",
    category: "em",
    color: "#EA580C",
    description: "Thermal molecular agitation felt as warmth.",
  },
  {
    id: "microwaves",
    name: "Microwaves",
    frequencyLabel: "10¹¹ – 10¹³ Hz",
    category: "em",
    color: "#D97706",
    description: "High-frequency electromagnetic carrier bands.",
  },
  {
    id: "radio",
    name: "Radio Waves",
    frequencyLabel: "10⁴ – 10¹¹ Hz",
    category: "em",
    color: "#CA8A04",
    description: "Long-wavelength electromagnetic waves traversing space.",
  },
  {
    id: "ultrasound",
    name: "Ultrasound",
    frequencyLabel: "~10⁴+ Hz",
    category: "sensory",
    color: "#0D9488",
    description: "Acoustic vibrations above the range of ordinary human hearing.",
  },
  {
    id: "sound-waves",
    name: "Sound Waves (7 Notes of the Scale)",
    frequencyLabel: "10¹ – 10⁴ Hz",
    category: "sensory",
    color: "#0F766E",
    description: "Audible vibrations interpreted by the ear and consciousness — harmonically organized into the 7 musical notes.",
    interactiveType: "musical_scale",
  },
  {
    id: "odors",
    name: "Odors",
    frequencyLabel: "~10¹ Hz",
    category: "sensory",
    color: "#059669",
    description: "Subtle chemical-vibratory emanations perceived via the olfactory sense.",
  },
  {
    id: "flavors",
    name: "Flavors",
    frequencyLabel: "~10¹ Hz",
    category: "sensory",
    color: "#15803D",
    description: "Gustatory vibratory impressions interpreted as taste.",
  },
  {
    id: "infrasound",
    name: "Infrasound",
    frequencyLabel: "< 20 Hz",
    category: "matter",
    color: "#4B5563",
    description: "Ultra-low mechanical vibrations felt rather than heard.",
  },
  {
    id: "matter-earth",
    name: "Matter / Earth",
    frequencyLabel: "Slowest Cohesion",
    category: "matter",
    color: "#78350F",
    description: "The densest vibratory keyboard where Spirit manifests as solid, tangible earthly form.",
  },
];

const NOTES = [
  { label: "Do (C)", freq: 261.63 },
  { label: "Re (D)", freq: 293.66 },
  { label: "Mi (E)", freq: 329.63 },
  { label: "Fa (F)", freq: 349.23 },
  { label: "Sol (G)", freq: 392.0 },
  { label: "La (A)", freq: 440.0 },
  { label: "Ti (B)", freq: 493.88 },
];

const SPECTRUM_COLORS = [
  { name: "Red", hex: "#EF4444", thz: "430 THz" },
  { name: "Orange", hex: "#F97316", thz: "480 THz" },
  { name: "Yellow", hex: "#EAB308", thz: "520 THz" },
  { name: "Green", hex: "#22C55E", thz: "565 THz" },
  { name: "Blue", hex: "#3B82F6", thz: "630 THz" },
  { name: "Indigo", hex: "#4F46E5", thz: "675 THz" },
  { name: "Violet", hex: "#9333EA", thz: "730 THz" },
];

export function CosmicKeyboardLab() {
  const [selected, setSelected] = useState<OctaveBand>(COSMIC_KEYBOARD_BANDS[5]);
  const [activeSpectrum, setActiveSpectrum] = useState(SPECTRUM_COLORS[4]);

  return (
    <div className="rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--accent-gold)]">
            <Sparkles className="h-3.5 w-3.5" /> Interactive Lab · First Temple Degree No. 3
          </span>
          <h3 className="font-display mt-1 text-2xl font-semibold text-[var(--text-primary)]">
            The Cosmic Keyboard of the Spirit
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Upright interactive explorer of the sideways diagram (pp. 24–25): click any vibratory landing to inspect its octave.
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-12">
        {/* Upright Staircase Keyboard */}
        <div className="space-y-1.5 lg:col-span-7">
          {COSMIC_KEYBOARD_BANDS.map((band, idx) => {
            const isActive = selected.id === band.id;
            const widthPct = 100 - idx * 2.2;
            return (
              <button
                key={band.id}
                type="button"
                onClick={() => setSelected(band)}
                style={{ width: `${widthPct}%` }}
                className={cn(
                  "flex items-center justify-between rounded-xl border px-3.5 py-2 text-left transition",
                  isActive
                    ? "border-[var(--accent-gold)] bg-[var(--bg-elevated)] shadow-sm ring-1 ring-[var(--accent-gold)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]/70 hover:bg-[var(--bg-elevated)]"
                )}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="h-3 w-3 shrink-0 rounded-full"
                    style={{ backgroundColor: band.color }}
                  />
                  <span className="truncate text-xs font-semibold text-[var(--text-primary)]">
                    {band.name}
                  </span>
                </div>
                <span className="ml-2 shrink-0 font-mono-tech text-[11px] text-[var(--text-muted)]">
                  {band.frequencyLabel}
                </span>
              </button>
            );
          })}
        </div>

        {/* Detail Inspector */}
        <div className="lg:col-span-5">
          <div className="sticky top-28 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5">
            <div className="flex items-center gap-2">
              <span
                className="h-3.5 w-3.5 rounded-full"
                style={{ backgroundColor: selected.color }}
              />
              <span className="font-mono-tech text-xs font-semibold text-[var(--text-muted)]">
                {selected.frequencyLabel}
              </span>
            </div>
            <h4 className="font-display mt-2 text-2xl font-semibold text-[var(--text-primary)]">
              {selected.name}
            </h4>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              {selected.description}
            </p>

            {selected.interactiveType === "musical_scale" && (
              <div className="mt-4 space-y-2 border-t border-[var(--border-subtle)] pt-4">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                  <Volume2 className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                  Play the 7 Notes of the Scale (Web Audio)
                </p>
                <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-7 lg:grid-cols-4">
                  {NOTES.map((n) => (
                    <button
                      key={n.label}
                      type="button"
                      onClick={() => playPureTone(n.freq, 0.9, 0.22)}
                      className="flex items-center justify-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-gold)] active:scale-95"
                    >
                      <Play className="h-2.5 w-2.5" />
                      {n.label.split(" ")[0]}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {selected.interactiveType === "color_spectrum" && (
              <div className="mt-4 space-y-3 border-t border-[var(--border-subtle)] pt-4">
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  7-Color Visible Spectrum
                </p>
                <div className="flex h-8 overflow-hidden rounded-xl border border-[var(--border-subtle)]">
                  {SPECTRUM_COLORS.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setActiveSpectrum(c)}
                      style={{ backgroundColor: c.hex }}
                      className="flex-1 transition hover:opacity-90"
                      title={`${c.name} (${c.thz})`}
                    />
                  ))}
                </div>
                <div className="flex items-center justify-between rounded-xl bg-[var(--bg-surface)] px-3 py-2 text-xs">
                  <span className="font-semibold text-[var(--text-primary)]">
                    {activeSpectrum.name}
                  </span>
                  <span className="font-mono-tech text-[var(--text-muted)]">
                    ~{activeSpectrum.thz}
                  </span>
                </div>
              </div>
            )}

            <div className="mt-5 rounded-xl bg-[var(--bg-surface)] p-3 text-xs italic text-[var(--text-secondary)]">
              &ldquo;There is no boundary, nor even any gap, between the keyboards of Spirit. They are like different landings of the same staircase.&rdquo; — Degree 1 No. 3
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
