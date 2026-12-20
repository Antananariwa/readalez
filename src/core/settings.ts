// Settings (SPEC.md feature 8): the values a reader can choose, their
// defaults, and reading them back from storage. src/ui/storage.ts keeps them
// on the device (ADR 0015), and src/ui/styles.css draws the themes, highlight
// colours and text sizes.

import type { Section } from "./text.ts";
import { readTimingValues } from "./tuning.ts";
import {
  clampSpeed,
  DEFAULT_TIMING,
  DEFAULT_WPM,
  type TimingValues,
} from "./timingValues.ts";

/** System follows the device's light or dark mode. */
export const THEMES = ["system", "light", "dark"] as const;
export type Theme = (typeof THEMES)[number];

/** The focus letter's colours, then off (SPEC.md feature 5, Highlight). */
export const HIGHLIGHTS = ["red", "orange", "green", "blue", "off"] as const;
export type Highlight = (typeof HIGHLIGHTS)[number];

/**
 * The word frame's text sizes, in CSS pixels at the browser's default font
 * size (SPEC.md feature 5, Text size).
 */
export const TEXT_SIZES = [24, 28, 32, 36, 40] as const;
export type TextSize = (typeof TEXT_SIZES)[number];

export interface Settings {
  /** The speed every book opens at, in words per minute (SPEC.md feature 6). */
  wpm: number;
  highlight: Highlight;
  theme: Theme;
  textSize: TextSize;
  /** The timing values, as set in pause tuning (SPEC.md feature 11). */
  timing: TimingValues;
}

export const DEFAULT_SETTINGS: Readonly<Settings> = Object.freeze({
  wpm: DEFAULT_WPM,
  highlight: "red",
  theme: "system",
  textSize: 36,
  timing: DEFAULT_TIMING,
});

/**
 * Settings from stored data of any shape. A missing or unknown value takes
 * its default, and a speed takes the nearest allowed one, so damaged or older
 * data never stops the app.
 */
export function readSettings(stored: unknown): Settings {
  const data: Record<string, unknown> =
    typeof stored === "object" && stored !== null
      ? (stored as Record<string, unknown>)
      : {};
  return {
    wpm:
      typeof data.wpm === "number"
        ? clampSpeed(data.wpm)
        : DEFAULT_SETTINGS.wpm,
    highlight: oneOf(HIGHLIGHTS, data.highlight, DEFAULT_SETTINGS.highlight),
    theme: oneOf(THEMES, data.theme, DEFAULT_SETTINGS.theme),
    textSize: oneOf(TEXT_SIZES, data.textSize, DEFAULT_SETTINGS.textSize),
    timing: readTimingValues(data.timing),
  };
}

function oneOf<T>(allowed: readonly T[], value: unknown, fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

/**
 * The sample word's text in Settings, which plays round and round (SPEC.md
 * feature 8). It has every pause that pause tuning sets (feature 11): clause,
 * sentence, verse line and paragraph ends, and long words. Its last words lead
 * back into its first, so it starts in lower case.
 */
export const SAMPLE: Section = {
  paragraphs: [
    {
      kind: "prose",
      text: "reading these words once more, you change the colour, flip the theme, nudge the size, tune the pauses. Each sentence ends; the next begins.",
    },
    {
      kind: "verse",
      lines: ["A poem rests", "at every line,", "then moves along."],
    },
    {
      kind: "prose",
      text: "Paragraphs (like this one) take longer: everything settles. You promise this is the last round, yet here you are, still",
    },
  ],
};
