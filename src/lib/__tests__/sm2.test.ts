import { describe, expect, it } from "vitest";
import { calculateNextReview, INITIAL_SM2_STATE } from "../sm2";

describe("SM-2 Spaced Repetition Scheduler", () => {
  it("schedules 1 day after first Good review and 6 days after second", () => {
    const t0 = new Date("2026-01-01T12:00:00Z");
    const r1 = calculateNextReview(INITIAL_SM2_STATE, 4, t0);
    expect(r1.repetitions).toBe(1);
    expect(r1.intervalDays).toBe(1);

    const r2 = calculateNextReview(r1, 4, new Date("2026-01-02T12:00:00Z"));
    expect(r2.repetitions).toBe(2);
    expect(r2.intervalDays).toBe(6);

    const r3 = calculateNextReview(r2, 5, new Date("2026-01-08T12:00:00Z"));
    expect(r3.repetitions).toBe(3);
    expect(r3.intervalDays).toBeGreaterThan(6);
  });

  it("resets repetitions to 0 and interval to 1 on Again (<3)", () => {
    const state = { easeFactor: 2.5, intervalDays: 12, repetitions: 3 };
    const res = calculateNextReview(state, 1, new Date("2026-01-10T12:00:00Z"));
    expect(res.repetitions).toBe(0);
    expect(res.intervalDays).toBe(1);
    expect(res.easeFactor).toBeGreaterThanOrEqual(1.3);
  });
});
