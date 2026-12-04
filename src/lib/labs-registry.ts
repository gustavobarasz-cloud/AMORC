export type LabSlug =
  | "cosmic-keyboard"
  | "wave-vibration"
  | "theosophical-reduction"
  | "candle-gazing"
  | "law-of-triangle"
  | "vowel-studio"
  | "psychic-centers";

export interface LabMeta {
  slug: LabSlug;
  title: string;
  degreeBadge: string;
  shortDesc: string;
  category: "Physics & Number" | "Meditation & Fire" | "Sound & Resonance" | "Psychic Anatomy";
  accentColor: string;
  featuredLessonSlug: string;
}

export const ALL_LABS: LabMeta[] = [
  {
    slug: "candle-gazing",
    title: "Candle Gazing & Flaming Rose Cross",
    degreeBadge: "Atrium 1 · Nos. 7–8",
    shortDesc:
      "Interactive dark-stage sanctum candle with flickering aura halo, Flaming Rose Cross visualization overlay, and concentration timer.",
    category: "Meditation & Fire",
    accentColor: "#D97706",
    featuredLessonSlug: "atrium-1-first-atrium-no-7",
  },
  {
    slug: "law-of-triangle",
    title: "Law of the Triangle Explorer",
    degreeBadge: "Atrium 1 No. 14 · Degree 9",
    shortDesc:
      "Explore five classical Rosicrucian triads and balance positive & negative polarities to illuminate the third point of manifestation.",
    category: "Physics & Number",
    accentColor: "#0F766E",
    featuredLessonSlug: "atrium-1-first-atrium-no-14",
  },
  {
    slug: "wave-vibration",
    title: "Wave & Vibration Simulator",
    degreeBadge: "Degree 1 · No. 2",
    shortDesc:
      "Manipulate Frequency (F), Period (T = 1/F), Wavelength (L = C/F), and Amplitude in real time on a live wave canvas.",
    category: "Physics & Number",
    accentColor: "#1D4ED8",
    featuredLessonSlug: "degree-1-first-degree-no-2",
  },
  {
    slug: "cosmic-keyboard",
    title: "Cosmic Keyboard of Spirit",
    degreeBadge: "Degree 1 · No. 3",
    shortDesc:
      "Upright interactive explorer of all 15 vibratory octaves from Earth/Matter to Spirit Energy with playable musical scale & color spectrum.",
    category: "Physics & Number",
    accentColor: "#4338CA",
    featuredLessonSlug: "degree-1-first-degree-no-3",
  },
  {
    slug: "theosophical-reduction",
    title: "Pythagorean Polarity Worksheet",
    degreeBadge: "Degree 1 · No. 3",
    shortDesc:
      "Live theosophical digit reducer (9 = 0) and self-checking polarity worksheet for all 6 textbook frequency exercises.",
    category: "Physics & Number",
    accentColor: "#B8860B",
    featuredLessonSlug: "degree-1-first-degree-no-3",
  },
  {
    slug: "vowel-studio",
    title: "Vowel Intonation & Cymatics Studio",
    degreeBadge: "Atrium 2 · Degree 7 Nos. 17–25",
    shortDesc:
      "Guided Inhale → Hold → Intone resonance studio for all 14 Rosicrucian vowel sounds with live sacred-geometry cymatics & Web Audio harmonics.",
    category: "Sound & Resonance",
    accentColor: "#6D28D9",
    featuredLessonSlug: "degree-7-seventh-degree-no-19",
  },
  {
    slug: "psychic-centers",
    title: "Psychic Centers & Aura Atlas",
    degreeBadge: "Degree 7 · Degree 10 Psychic Awakening",
    shortDesc:
      "Interactive anatomical & auric map of the 7 psychic centers, endocrine glands, playable vowel frequencies, and aura color meanings.",
    category: "Psychic Anatomy",
    accentColor: "#7E22CE",
    featuredLessonSlug: "degree-10-psychic-awakening-no-1",
  },
];

const LAB_BY_SLUG = new Map<LabSlug, LabMeta>(ALL_LABS.map((l) => [l.slug, l]));

export function getLabMeta(slug: string): LabMeta | null {
  return LAB_BY_SLUG.get(slug as LabSlug) ?? null;
}

export function getLabsForLessonSlug(lessonSlug: string): LabMeta[] {
  const s = lessonSlug.toLowerCase();
  const matched: LabSlug[] = [];

  if (s === "atrium-1-first-atrium-no-7" || s === "atrium-1-first-atrium-no-8") {
    matched.push("candle-gazing");
  }
  if (s === "atrium-1-first-atrium-no-14" || s === "degree-9-ninth-degree-no-7") {
    matched.push("law-of-triangle");
  }
  if (s === "degree-1-first-degree-no-2") {
    matched.push("wave-vibration");
  }
  if (s === "degree-1-first-degree-no-3") {
    matched.push("cosmic-keyboard", "theosophical-reduction");
  }
  if (
    s === "atrium-2-second-atrium-no-14" ||
    /^degree-7-seventh-degree-no-(1[7-9]|2[0-5])$/.test(s)
  ) {
    matched.push("vowel-studio");
  }
  if (
    s === "degree-7-seventh-degree-no-2" ||
    /^degree-7-seventh-degree-no-1[1-4]$/.test(s) ||
    /^degree-10-psychic-awakening-no-[1-4]$/.test(s)
  ) {
    matched.push("psychic-centers");
  }

  return matched
    .map((slug) => LAB_BY_SLUG.get(slug))
    .filter((m): m is LabMeta => Boolean(m));
}
