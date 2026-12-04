import { describe, expect, it } from "vitest";
import { DEGREE_ONE_WORKSHEET, reduceFrequency } from "../theosophical";

describe("Pythagorean Theosophical Reduction", () => {
  it("matches Degree 1 No. 3 worked examples 372 and 875", () => {
    const r372 = reduceFrequency(372);
    expect(r372.finalDigit).toBe(3);
    expect(r372.polarity).toBe("negative");

    const r875 = reduceFrequency(875);
    expect(r875.finalDigit).toBe(2);
    expect(r875.polarity).toBe("positive");
  });

  it("treats 9 as 0 (even/positive) per page 29 rule", () => {
    const r9 = reduceFrequency(9);
    expect(r9.finalDigit).toBe(0);
    expect(r9.polarity).toBe("positive");

    const r18 = reduceFrequency(18);
    expect(r18.finalDigit).toBe(0);
    expect(r18.polarity).toBe("positive");
  });

  it("solves all 6 Degree 1 No. 3 worksheet exercises accurately", () => {
    for (const item of DEGREE_ONE_WORKSHEET) {
      const res = reduceFrequency(item.frequency);
      expect(res.polarity).toBe(item.expectedPolarity);
    }
  });
});
