export type SoundscapeMode = "off" | "temple_drone" | "theta_focus" | "sanctum_rain";

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;
  if (!audioCtx) {
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume();
  }
  return audioCtx;
}

export function playSanctumBell(volume = 0.25): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const partials = [
    { freq: 432, gain: 0.6, decay: 3.4 },
    { freq: 864, gain: 0.25, decay: 2.4 },
    { freq: 1296, gain: 0.12, decay: 1.6 },
  ];

  partials.forEach(({ freq, gain, decay }) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(Math.max(0.001, gain * volume), now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, now + decay);

    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + decay + 0.05);
  });
}

export function playPureTone(freqHz: number, durationSec = 1.2, volume = 0.2): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(freqHz, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + durationSec + 0.05);
}

const VOWEL_HARMONIC_PROFILES: Record<string, { root: number; fifth: number; formant: number }> = {
  OM: { root: 136.1, fifth: 204.15, formant: 420 },
  AUM: { root: 128.0, fifth: 192.0, formant: 480 },
  RA: { root: 144.0, fifth: 216.0, formant: 680 },
  MA: { root: 146.83, fifth: 220.25, formant: 620 },
  MAR: { root: 152.0, fifth: 228.0, formant: 640 },
  THA: { root: 164.81, fifth: 247.22, formant: 560 },
  EH: { root: 174.61, fifth: 261.92, formant: 520 },
  MEH: { root: 185.0, fifth: 277.5, formant: 500 },
  EHM: { root: 196.0, fifth: 294.0, formant: 460 },
  EHR: { root: 207.65, fifth: 311.48, formant: 540 },
  THO: { root: 160.0, fifth: 240.0, formant: 440 },
  KHEI: { root: 220.0, fifth: 330.0, formant: 590 },
  "RA-MA": { root: 144.0, fifth: 216.0, formant: 650 },
  "MA-THA-OM": { root: 136.1, fifth: 204.15, formant: 520 },
};

export function playVowelHarmonic(vowelKey: string, durationSec = 4.2, volume = 0.22): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const profile = VOWEL_HARMONIC_PROFILES[vowelKey.toUpperCase()] ?? VOWEL_HARMONIC_PROFILES.OM;
  const now = ctx.currentTime;

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, now);
  master.gain.linearRampToValueAtTime(volume, now + 0.55);
  master.gain.setValueAtTime(volume, now + Math.max(0.6, durationSec - 1.1));
  master.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(profile.formant, now);
  filter.Q.setValueAtTime(2.4, now);

  filter.connect(master);
  master.connect(ctx.destination);

  const layers = [
    { freq: profile.root, type: "sawtooth" as OscillatorType, gain: 0.42 },
    { freq: profile.root * 2, type: "sine" as OscillatorType, gain: 0.35 },
    { freq: profile.fifth, type: "sine" as OscillatorType, gain: 0.25 },
  ];

  layers.forEach((layer) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = layer.type;
    osc.frequency.setValueAtTime(layer.freq, now);
    g.gain.setValueAtTime(layer.gain, now);
    osc.connect(g);
    g.connect(filter);
    osc.start(now);
    osc.stop(now + durationSec + 0.08);
  });
}

class AmbientSoundscapeEngine {
  private mode: SoundscapeMode = "off";
  private masterGain: GainNode | null = null;
  private stopFns: (() => void)[] = [];
  private volume = 0.14;

  getMode(): SoundscapeMode {
    return this.mode;
  }

  setVolume(vol: number): void {
    this.volume = Math.max(0.01, Math.min(0.5, vol));
    const ctx = getAudioContext();
    if (ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.volume, ctx.currentTime, 0.15);
    }
  }

  stop(): void {
    const ctx = getAudioContext();
    if (ctx && this.masterGain) {
      try {
        this.masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.12);
      } catch {
        // ignore
      }
    }
    const fns = this.stopFns;
    this.stopFns = [];
    setTimeout(() => {
      fns.forEach((fn) => {
        try {
          fn();
        } catch {
          // ignore
        }
      });
    }, 250);
    this.masterGain = null;
    this.mode = "off";
  }

  start(mode: SoundscapeMode, vol = this.volume): void {
    if (mode === "off") {
      this.stop();
      return;
    }
    if (this.mode === mode) {
      this.setVolume(vol);
      return;
    }
    this.stop();
    const ctx = getAudioContext();
    if (!ctx) return;

    this.mode = mode;
    this.volume = Math.max(0.01, Math.min(0.5, vol));

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.linearRampToValueAtTime(this.volume, ctx.currentTime + 0.8);
    master.connect(ctx.destination);
    this.masterGain = master;

    if (mode === "temple_drone") {
      const freqs = [136.1, 204.15, 272.2];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = idx === 0 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(f, ctx.currentTime);
        g.gain.setValueAtTime(idx === 0 ? 0.4 : 0.22, ctx.currentTime);
        osc.connect(g);
        g.connect(master);
        osc.start();
        this.stopFns.push(() => {
          osc.stop();
          osc.disconnect();
        });
      });
    } else if (mode === "theta_focus") {
      // Gentle 6 Hz binaural-style harmonic pad
      [216, 222, 108].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, ctx.currentTime);
        g.gain.setValueAtTime(idx === 2 ? 0.3 : 0.28, ctx.currentTime);
        osc.connect(g);
        g.connect(master);
        osc.start();
        this.stopFns.push(() => {
          osc.stop();
          osc.disconnect();
        });
      });
    } else if (mode === "sanctum_rain") {
      // Soft lowpass-filtered pink-ish noise buffer
      const bufferSize = ctx.sampleRate * 3;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = buffer.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + white * 0.099046;
        b1 = 0.963 * b1 + white * 0.2965164;
        b2 = 0.57 * b2 + white * 1.0526913;
        output[i] = (b0 + b1 + b2 + white * 0.1848) * 0.08;
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(780, ctx.currentTime);

      src.connect(filter);
      filter.connect(master);
      src.start();
      this.stopFns.push(() => {
        src.stop();
        src.disconnect();
      });
    }
  }
}

export const soundscapeEngine = new AmbientSoundscapeEngine();
