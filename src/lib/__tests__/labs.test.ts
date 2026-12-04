import { describe, expect, it } from "vitest";
import { ALL_LABS, getLabMeta, getLabsForLessonSlug } from "../labs-registry";
import { buildActiveRecallQuestions } from "../quiz";

describe("Labs Registry & Active Recall Quiz Generator", () => {
  it("contains all 7 interactive labs and resolves slugs cleanly", () => {
    expect(ALL_LABS).toHaveLength(7);
    expect(getLabMeta("candle-gazing")?.title).toContain("Candle Gazing");
    expect(getLabMeta("vowel-studio")?.title).toContain("Vowel Intonation");
    expect(getLabMeta("non-existent")).toBeNull();
  });

  it("maps key AMORC lessons to their embedded labs", () => {
    expect(getLabsForLessonSlug("atrium-1-first-atrium-no-7").map((l) => l.slug)).toContain("candle-gazing");
    expect(getLabsForLessonSlug("degree-1-first-degree-no-3").map((l) => l.slug)).toEqual([
      "cosmic-keyboard",
      "theosophical-reduction",
    ]);
    expect(getLabsForLessonSlug("degree-7-seventh-degree-no-19").map((l) => l.slug)).toContain("vowel-studio");
    expect(getLabsForLessonSlug("degree-10-psychic-awakening-no-2").map((l) => l.slug)).toContain("psychic-centers");
  });

  it("builds valid 4-option active recall questions from summary principles", () => {
    const qs = buildActiveRecallQuestions([
      {
        id: "sum-1",
        principleText:
          "Rosicrucians make a clear distinction between Soul and Spirit as complementary energies.",
      },
      {
        id: "sum-2",
        principleText:
          "From a mystical point of view, these four forces are manifestations of Spirit vibrations.",
      },
    ]);
    expect(qs.length).toBe(2);
    for (const q of qs) {
      expect(q.options).toHaveLength(4);
      expect(q.options.some((o) => o.toLowerCase() === q.answer.toLowerCase())).toBe(true);
    }
  });
});
