// Settings (SPEC.md feature 8): the values a reader can choose, their
// defaults, and reading them back from storage. src/ui/storage.ts keeps them
// on the device (ADR 0015), and src/ui/styles.css draws the highlight
// colours and text sizes.

import type { Section } from "./text.ts";
import { readTimingValues } from "./tuning.ts";
import {
  clampSpeed,
  DEFAULT_TIMING,
  DEFAULT_WPM,
  type TimingValues,
} from "./timingValues.ts";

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
  textSize: TextSize;
  /** The timing values, as set in pause tuning (SPEC.md feature 11). */
  timing: TimingValues;
}

export const DEFAULT_SETTINGS: Readonly<Settings> = Object.freeze({
  wpm: DEFAULT_WPM,
  highlight: "red",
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
 * sentence, verse line and paragraph ends, and long words.
 *
 * Baroness Orczy (died 1947), The Scarlet Pimpernel, chapter XII: public
 * domain (SPEC.md, Legal and licensing). Text from the built-in book, the
 * Standard Ebooks edition (CC0). tests/builtInBooks.test.ts compares the two.
 */
export const SAMPLE: Section = {
  paragraphs: [
    {
      kind: "prose",
      text: "Everywhere the absurd, silly words met her: people seemed to have little else to speak about, even the Prince had asked her, with a little laugh, whether she appreciated her husband’s latest poetic efforts.",
    },
    {
      kind: "prose",
      text: "“All done in the tying of a cravat,” Sir Percy had declared to his clique of admirers.",
    },
    {
      kind: "verse",
      lines: [
        "“We seek him here, we seek him there,",
        "Those Frenchies seek him everywhere.",
        "Is he in heaven?—Is he in hell,",
        "That demmed, elusive Pimpernel?”",
      ],
    },
    {
      kind: "prose",
      text: "Sir Percy’s bon mot had gone the round of the brilliant reception-rooms. The Prince was enchanted. He vowed that life without Blakeney would be but a dreary desert. Then, taking him by the arm, had led him to the cardroom, and engaged him in a long game of hazard.",
    },
  ],
};
