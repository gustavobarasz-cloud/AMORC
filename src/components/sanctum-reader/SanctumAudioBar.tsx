"use client";

import React, { useEffect, useRef, useState } from "react";
import { Headphones, Music2, Pause, Play, SkipBack, SkipForward, Square } from "lucide-react";
import { soundscapeEngine, type SoundscapeMode } from "@/lib/audio";
import { cn } from "@/lib/utils";

export interface NarrationChunk {
  blockId: string;
  text: string;
}

const SOUNDSCAPES: { id: SoundscapeMode; label: string }[] = [
  { id: "off", label: "Silence" },
  { id: "temple_drone", label: "Temple Drone" },
  { id: "theta_focus", label: "Theta Focus" },
  { id: "sanctum_rain", label: "Sanctum Rain" },
];

export function SanctumAudioBar({
  chunks,
  onActiveBlockChange,
}: {
  chunks: NarrationChunk[];
  onActiveBlockChange: (blockId: string | null) => void;
}) {
  const [speechSupported, setSpeechSupported] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [rate, setRate] = useState(1.0);
  const [soundscape, setSoundscape] = useState<SoundscapeMode>("off");
  const [ambientVol, setAmbientVol] = useState(0.14);

  const activeSessionRef = useRef(0);
  const rateRef = useRef(rate);
  rateRef.current = rate;

  useEffect(() => {
    setSpeechSupported(typeof window !== "undefined" && "speechSynthesis" in window);
    return () => {
      activeSessionRef.current += 1;
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      soundscapeEngine.stop();
    };
  }, []);

  const speakAt = (idx: number) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();

    if (idx < 0 || idx >= chunks.length) {
      setPlaying(false);
      onActiveBlockChange(null);
      return;
    }

    const sessionId = ++activeSessionRef.current;
    setCurrentIdx(idx);
    setPlaying(true);
    const chunk = chunks[idx];
    onActiveBlockChange(chunk.blockId);

    const utter = new SpeechSynthesisUtterance(chunk.text);
    utter.rate = rateRef.current;
    utter.onend = () => {
      if (activeSessionRef.current !== sessionId) return;
      if (idx + 1 < chunks.length) {
        speakAt(idx + 1);
      } else {
        setPlaying(false);
        onActiveBlockChange(null);
      }
    };
    utter.onerror = () => {
      if (activeSessionRef.current !== sessionId) return;
      setPlaying(false);
      onActiveBlockChange(null);
    };

    window.speechSynthesis.speak(utter);
  };

  const stopNarration = () => {
    activeSessionRef.current += 1;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setPlaying(false);
    onActiveBlockChange(null);
  };

  const togglePlay = () => {
    if (playing) {
      stopNarration();
    } else {
      speakAt(currentIdx < chunks.length ? currentIdx : 0);
    }
  };

  const changeSoundscape = (mode: SoundscapeMode) => {
    setSoundscape(mode);
    soundscapeEngine.start(mode, ambientVol);
  };

  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
      {/* Audiobook Narration Controls */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-gold)]">
          <Headphones className="h-3.5 w-3.5" />
          Listen
        </span>
        {speechSupported ? (
          <>
            <button
              type="button"
              onClick={() => speakAt(Math.max(0, currentIdx - 1))}
              disabled={!playing && currentIdx === 0}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1.5 text-[var(--text-secondary)] disabled:opacity-40"
              title="Previous paragraph"
            >
              <SkipBack className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={togglePlay}
              disabled={chunks.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--text-primary)] px-3 py-1.5 text-xs font-medium text-[var(--bg-canvas)] hover:opacity-90 disabled:opacity-40"
            >
              {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              {playing ? "Pause" : "Narrate"}
            </button>
            {playing && (
              <button
                type="button"
                onClick={stopNarration}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1.5 text-[var(--text-secondary)]"
                title="Stop narration"
              >
                <Square className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => speakAt(Math.min(chunks.length - 1, currentIdx + 1))}
              disabled={currentIdx >= chunks.length - 1}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1.5 text-[var(--text-secondary)] disabled:opacity-40"
              title="Next paragraph"
            >
              <SkipForward className="h-3.5 w-3.5" />
            </button>
            <select
              value={rate}
              onChange={(e) => {
                const nextRate = Number(e.target.value);
                setRate(nextRate);
                rateRef.current = nextRate;
                if (playing) speakAt(currentIdx);
              }}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1 font-mono-tech text-[11px] text-[var(--text-secondary)]"
              aria-label="Narration speed"
            >
              <option value={0.85}>0.85x</option>
              <option value={1.0}>1.0x</option>
              <option value={1.15}>1.15x</option>
              <option value={1.3}>1.3x</option>
            </select>
            {playing && (
              <span className="font-mono-tech text-[11px] text-[var(--text-muted)]">
                {currentIdx + 1}/{chunks.length}
              </span>
            )}
          </>
        ) : (
          <span className="text-xs text-[var(--text-muted)]">
            Speech synthesis unavailable in this browser
          </span>
        )}
      </div>

      {/* Ambient Soundscape Controls */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-muted)]">
          <Music2 className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
          Ambient:
        </span>
        <div className="flex flex-wrap gap-1">
          {SOUNDSCAPES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => changeSoundscape(s.id)}
              className={cn(
                "rounded-lg px-2.5 py-1 text-[11px] font-medium transition",
                soundscape === s.id
                  ? "bg-[var(--accent-primary)] text-white"
                  : "border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
        {soundscape !== "off" && (
          <input
            type="range"
            min={0.03}
            max={0.35}
            step={0.02}
            value={ambientVol}
            onChange={(e) => {
              const v = Number(e.target.value);
              setAmbientVol(v);
              soundscapeEngine.setVolume(v);
            }}
            className="w-16 accent-teal-600"
            title="Ambient volume"
          />
        )}
      </div>
    </div>
  );
}
