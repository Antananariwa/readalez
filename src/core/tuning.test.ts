import { describe, expect, it } from "vitest";
import { timeWords, wordDuration } from "./durations.ts";
import { splitText, wordText } from "./text.ts";
import { DEFAULT_TIMING } from "./timingValues.ts";
import {
  TIMING_KEYS,
  TIMING_LIMITS,
  readTimingValues,
  timingText,
} from "./tuning.ts";
import { TUNING_SAMPLE } from "./tuningSample.ts";

describe("TIMING_LIMITS", () => {
  // The sliders' ranges and steps (SPEC.md feature 11).
  it("gives each value its range and step", () => {
    expect(TIMING_LIMITS).toEqual({
      longWordLetters: { min: 5, max: 13, step: 1 },
      longWord: { min: 1, max: 2, step: 0.1 },
      clause: { min: 1, max: 3, step: 0.1 },
      verseLine: { min: 1, max: 5, step: 0.1 },
      sentence: { min: 1, max: 5, step: 0.1 },
      paragraph: { min: 1, max: 10, step: 0.5 },
      start: { min: 1, max: 3, step: 0.1 },
    });
  });

  it("holds every default within its range and on a step", () => {
    for (const key of TIMING_KEYS) {
      const { min, max, step } = TIMING_LIMITS[key];
      const value = DEFAULT_TIMING[key];
      expect(value).toBeGreaterThanOrEqual(min);
      expect(value).toBeLessThanOrEqual(max);
      const steps = (value - min) / step;
      expect(Math.abs(steps - Math.round(steps))).toBeLessThan(1e-9);
    }
  });
});

describe("readTimingValues", () => {
  it("reads back stored values", () => {
    const stored = { ...DEFAULT_TIMING, sentence: 3, longWordLetters: 10 };
    expect(readTimingValues(stored)).toEqual(stored);
  });

  it("gives the defaults when nothing usable is stored", () => {
    for (const stored of [undefined, null, "fast", 42, []]) {
      expect(readTimingValues(stored)).toEqual(DEFAULT_TIMING);
    }
  });

  it("replaces each unusable value with its default and keeps the rest", () => {
    expect(
      readTimingValues({ clause: "long", verseLine: Number.NaN, sentence: 3 }),
    ).toEqual({ ...DEFAULT_TIMING, sentence: 3 });
  });

  it("moves a value out of range to the nearest end of it", () => {
    expect(readTimingValues({ paragraph: 50, start: 0.2 })).toEqual({
      ...DEFAULT_TIMING,
      paragraph: 10,
      start: 1,
    });
  });

  it("leaves out fields it doesn't know", () => {
    expect(readTimingValues({ ...DEFAULT_TIMING, comma: 9 })).toEqual(
      DEFAULT_TIMING,
    );
  });
});

describe("timingText", () => {
  it("gives the speed and every value as JSON", () => {
    expect(timingText({ ...DEFAULT_TIMING, sentence: 3 }, 300)).toBe(
      [
        "{",
        '  "wpm": 300,',
        '  "longWordLetters": 8,',
        '  "longWord": 1.3,',
        '  "clause": 1.5,',
        '  "verseLine": 2,',
        '  "sentence": 3,',
        '  "paragraph": 5,',
        '  "start": 1.5',
        "}",
      ].join("\n"),
    );
  });
});

describe("TUNING_SAMPLE", () => {
  // Every timing value shows in the sample (SPEC.md feature 11).
  // The start factor is left out: it applies to whichever word plays first.
  it("changes some word's factor when any other value changes", () => {
    const words = splitText([TUNING_SAMPLE]);
    const factors = timeWords(words).factors;
    for (const key of TIMING_KEYS.filter((k) => k !== "start")) {
      const values = { ...DEFAULT_TIMING, [key]: TIMING_LIMITS[key].max };
      expect(timeWords(words, values).factors, key).not.toEqual(factors);
    }
  });

  // The issue's check: raising the sentence end by 1× at 300 wpm shows a
  // short word ending a sentence 200 ms longer (#19).
  it("shows feet!” 200 ms longer at 300 wpm with the sentence end at 3×", () => {
    const words = splitText([TUNING_SAMPLE]);
    const i = words.findIndex((w) => wordText(w) === "feet!”");
    const before = wordDuration(timeWords(words), i, 300);
    const after = wordDuration(
      timeWords(words, { ...DEFAULT_TIMING, sentence: 3 }),
      i,
      300,
    );
    expect([before, after]).toEqual([400, 600]);
  });
});
