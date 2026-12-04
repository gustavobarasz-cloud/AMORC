export type Polarity = "positive" | "negative";

export interface ReductionStep {
  digits: number[];
  rawSum: number;
  normalizedDigits: number[];
}

export interface TheosophicalReductionResult {
  input: string;
  numericValue: number;
  steps: ReductionStep[];
  finalDigit: number;
  polarity: Polarity;
  moduloNineMultiple: number;
  moduloRemainder: number;
}

/**
 * Computes Pythagorean / Rosicrucian Theosophical Reduction as taught in Degree 1 No. 3:
 * - Sums all digits repeatedly until a single digit remains.
 * - Note from Degree 1 No. 3 p. 29: in theosophical reduction, 9 = 0.
 * - Even final digit (0, 2, 4, 6, 8) => Positive Polarity.
 * - Odd final digit (1, 3, 5, 7) => Negative Polarity.
 */
export function reduceFrequency(rawInput: string | number): TheosophicalReductionResult {
  const cleaned = String(rawInput).replace(/[^0-9]/g, "");
  if (!cleaned) {
    throw new Error("Frequency must contain at least one digit.");
  }

  const numericValue = Number.parseInt(cleaned, 10);
  const steps: ReductionStep[] = [];

  let current = cleaned;
  // Iteratively reduce until single digit
  while (true) {
    const digits = current.split("").map((d) => Number.parseInt(d, 10));
    const normalizedDigits = digits.map((d) => (d === 9 ? 0 : d));
    const rawSum = digits.reduce((acc, d) => acc + d, 0);
    steps.push({ digits, rawSum, normalizedDigits });

    if (rawSum < 10) {
      break;
    }
    current = String(rawSum);
  }

  const rawFinal = steps[steps.length - 1].rawSum;
  const finalDigit = rawFinal === 9 ? 0 : rawFinal;
  const polarity: Polarity = finalDigit % 2 === 0 ? "positive" : "negative";

  const moduloNineMultiple = Math.floor(numericValue / 9) * 9;
  const moduloRemainder = numericValue - moduloNineMultiple;

  return {
    input: cleaned,
    numericValue,
    steps,
    finalDigit,
    polarity,
    moduloNineMultiple,
    moduloRemainder,
  };
}

export interface DegreeOneWorksheetItem {
  id: string;
  displayFrequency: string;
  frequency: number;
  expectedPolarity: Polarity;
  isExample?: boolean;
}

export const DEGREE_ONE_WORKSHEET: DegreeOneWorksheetItem[] = [
  { id: "ex-1", displayFrequency: "219", frequency: 219, expectedPolarity: "negative", isExample: true },
  { id: "q-1", displayFrequency: "362", frequency: 362, expectedPolarity: "positive" },
  { id: "q-2", displayFrequency: "1,591", frequency: 1591, expectedPolarity: "negative" },
  { id: "q-3", displayFrequency: "38,985", frequency: 38985, expectedPolarity: "positive" },
  { id: "q-4", displayFrequency: "793,832,121", frequency: 793832121, expectedPolarity: "positive" },
  { id: "q-5", displayFrequency: "282,428,652,392", frequency: 282428652392, expectedPolarity: "positive" },
];
