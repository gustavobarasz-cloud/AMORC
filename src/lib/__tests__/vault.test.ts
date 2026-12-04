import { describe, expect, it } from "vitest";
import { parseVaultPayload, serializeVaultPayload } from "../client-db";

describe("Living Notebook JSON Vault Export/Import", () => {
  it("round-trips serialized vault data cleanly", () => {
    const raw = serializeVaultPayload({
      lessonProgress: [
        {
          lessonSlug: "atrium-1-first-atrium-no-1",
          status: "completed",
          lastReadAt: "2026-12-04T10:00:00Z",
          completedAt: "2026-12-04T10:30:00Z",
          scrollPercent: 100,
          readCount: 1,
        },
      ],
      highlights: [
        {
          id: "hl-1",
          lessonSlug: "atrium-1-first-atrium-no-1",
          lessonTitle: "First Atrium No. 1",
          degreeSlug: "atrium-1",
          blockId: "blk-1",
          quotedText: "Spirit is the universal energy which gives to matter the tangible expression.",
          color: "gold",
          note: "Core distinction from Soul",
          createdAt: "2026-12-04T10:15:00Z",
          updatedAt: "2026-12-04T10:15:00Z",
        },
      ],
      reflections: [],
      practiceLogs: [],
      initiationReports: [],
      reviewProgress: [],
      userPreferences: [],
    });

    const parsed = parseVaultPayload(raw);
    expect(parsed.schemaVersion).toBe(1);
    expect(parsed.lessonProgress).toHaveLength(1);
    expect(parsed.highlights[0].note).toBe("Core distinction from Soul");
  });

  it("rejects malformed backup JSON", () => {
    expect(() => parseVaultPayload('{"schemaVersion": 99}')).toThrow();
  });
});
