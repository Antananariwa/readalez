// The tuning screen (SPEC.md feature 11): each slider's range and step,
// tuned values read back from storage, and the text Copy values puts on the
// clipboard.

import { DEFAULT_TIMING, type TimingValues } from "./timingValues.ts";

export interface Limit {
  min: number;
  max: number;
  step: number;
}

/**
 * Each slider's range and step. No factor goes below 1×, since a pause can't
 * make a word shorter than an ordinary one. The threshold stops at 13
 * letters, the longest chunk of a long word (SPEC.md feature 5); the
 * long-word factor at 1× turns long words off altogether.
 */
export const TIMING_LIMITS: Readonly<Record<keyof TimingValues, Limit>> =
  Object.freeze({
    longWordLetters: { min: 5, max: 13, step: 1 },
    longWord: { min: 1, max: 2, step: 0.1 },
    clause: { min: 1, max: 3, step: 0.1 },
    verseLine: { min: 1, max: 5, step: 0.1 },
    sentence: { min: 1, max: 5, step: 0.1 },
    paragraph: { min: 1, max: 10, step: 0.5 },
    start: { min: 1, max: 3, step: 0.1 },
  });

/** The values in the order of SPEC.md feature 6's table. */
export const TIMING_KEYS = Object.keys(
  DEFAULT_TIMING,
) as (keyof TimingValues)[];

/**
 * Timing values from stored data of any shape. A missing value takes its
 * default, and a value out of range the nearest end of it, so damaged or
 * older data never stops the app.
 */
export function readTimingValues(stored: unknown): TimingValues {
  const data: Record<string, unknown> =
    typeof stored === "object" && stored !== null
      ? (stored as Record<string, unknown>)
      : {};
  const values: TimingValues = { ...DEFAULT_TIMING };
  for (const key of TIMING_KEYS) {
    const value = data[key];
    if (typeof value !== "number" || !Number.isFinite(value)) continue;
    const { min, max } = TIMING_LIMITS[key];
    values[key] = Math.min(max, Math.max(min, value));
  }
  return values;
}

/**
 * The text Copy values puts on the clipboard: the values as JSON, after the
 * speed they were tuned at, ready to paste into an issue and from there into
 * `DEFAULT_TIMING`.
 */
export function timingText(
  values: Readonly<TimingValues>,
  wpm: number,
): string {
  return JSON.stringify({ wpm, ...values }, null, 2);
}
