export interface ActiveRecallQuestion {
  id: string;
  promptBefore: string;
  promptAfter: string;
  answer: string;
  options: string[];
  fullPrinciple: string;
}

const FALLBACK_TERMS = [
  "Spirit",
  "Soul",
  "Cosmic Consciousness",
  "Vibrations",
  "Vital Life Force",
  "Polarity",
  "Intuition",
  "Sanctum",
  "Harmony",
  "Illumination",
];

const PRIORITY_KEYWORDS = [
  "Cosmic Consciousness",
  "Vital Life Force",
  "Cosmic Keyboard",
  "Objective Consciousness",
  "Law of the Triangle",
  "Theosophical Reduction",
  "Spiritual Alchemy",
  "Psychic Centers",
  "Vibrations",
  "Frequency",
  "Wavelength",
  "Amplitude",
  "Polarity",
  "Égrégore",
  "Subconscious",
  "Intuition",
  "Meditation",
  "Visualization",
  "Concentration",
  "Telepathy",
  "Reincarnation",
  "Harmony",
  "Cohesion",
  "Adhesion",
  "Attraction",
  "Repulsion",
  "Spirit",
  "Soul",
  "Aura",
  "Matter",
  "Energy",
  "Light",
];

export function buildActiveRecallQuestions(
  cards: { id: string; principleText: string }[],
  maxQuestions = 4
): ActiveRecallQuestion[] {
  const out: ActiveRecallQuestion[] = [];

  for (const card of cards) {
    if (out.length >= maxQuestions) break;
    const text = card.principleText.trim();
    if (text.length < 30) continue;

    // Try matching a priority Rosicrucian keyword first
    let targetWord: string | null = null;
    let matchIndex = -1;
    let matchLength = 0;

    for (const kw of PRIORITY_KEYWORDS) {
      const re = new RegExp(`\\b${kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
      const m = re.exec(text);
      if (m) {
        targetWord = m[0];
        matchIndex = m.index;
        matchLength = m[0].length;
        break;
      }
    }

    // Fallback: pick a meaningful capitalized or long (>6 chars) non-initial word
    if (!targetWord) {
      const wordRe = /\b([A-Za-z]{6,16})\b/g;
      let m: RegExpExecArray | null;
      while ((m = wordRe.exec(text)) !== null) {
        if (m.index > 10) {
          targetWord = m[1];
          matchIndex = m.index;
          matchLength = m[1].length;
          break;
        }
      }
    }

    if (!targetWord || matchIndex < 0) continue;

    const promptBefore = text.slice(0, matchIndex);
    const promptAfter = text.slice(matchIndex + matchLength);

    // Deterministic 3 distractors distinct from targetWord
    const pool = [...PRIORITY_KEYWORDS, ...FALLBACK_TERMS].filter(
      (t) => t.toLowerCase() !== targetWord!.toLowerCase()
    );
    const seed = card.id.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const distractors: string[] = [];
    for (let i = 0; i < pool.length && distractors.length < 3; i++) {
      const pick = pool[(seed + i * 7) % pool.length];
      if (!distractors.some((d) => d.toLowerCase() === pick.toLowerCase())) {
        distractors.push(pick);
      }
    }

    // Deterministic option ordering
    const options = [targetWord, ...distractors];
    const swapIdx = seed % options.length;
    [options[0], options[swapIdx]] = [options[swapIdx], options[0]];

    out.push({
      id: card.id,
      promptBefore,
      promptAfter,
      answer: targetWord,
      options,
      fullPrinciple: text,
    });
  }

  return out;
}
