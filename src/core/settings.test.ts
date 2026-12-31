import { describe, expect, it } from "vitest";
import { DEFAULT_TIMING } from "./timingValues.ts";
import {
  DEFAULT_SETTINGS,
  HIGHLIGHTS,
  TEXT_SIZES,
  readSettings,
} from "./settings.ts";

describe("settings", () => {
  // Pinned to SPEC.md features 5, 6 and 8.
  it("offers SPEC.md's choices and defaults", () => {
    expect(HIGHLIGHTS).toEqual(["red", "orange", "green", "blue", "off"]);
    expect(TEXT_SIZES).toEqual([24, 28, 32, 36, 40]);
    expect(DEFAULT_SETTINGS).toEqual({
      wpm: 300,
      highlight: "red",
      textSize: 36,
      timing: DEFAULT_TIMING,
    });
  });
});

describe("readSettings", () => {
  it("reads back stored settings", () => {
    const stored = {
      wpm: 450,
      highlight: "blue",
      textSize: 40,
      timing: { ...DEFAULT_TIMING, sentence: 3 },
    };
    expect(readSettings(stored)).toEqual(stored);
  });

  it("gives the defaults when nothing usable is stored", () => {
    for (const stored of [undefined, null, "dark", 42, []]) {
      expect(readSettings(stored)).toEqual(DEFAULT_SETTINGS);
    }
  });

  it("replaces each unknown value with its default and keeps the rest", () => {
    expect(
      readSettings({
        wpm: "fast",
        highlight: "purple",
        textSize: 28,
      }),
    ).toEqual({ ...DEFAULT_SETTINGS, textSize: 28 });
  });

  it("moves a speed to the nearest allowed one", () => {
    expect(readSettings({ wpm: 2000 }).wpm).toBe(1000);
    expect(readSettings({ wpm: 454 }).wpm).toBe(450);
    expect(readSettings({ wpm: Number.NaN }).wpm).toBe(300);
  });

  // Settings stored before pause tuning (#19) have no timing values.
  it("gives the default timing values when none are stored", () => {
    expect(readSettings({ wpm: 450 }).timing).toEqual(DEFAULT_TIMING);
  });

  // Settings stored before the light theme was removed (#173) have a theme.
  it("reads settings stored with a theme, without the theme", () => {
    const kept = { ...DEFAULT_SETTINGS, wpm: 450, highlight: "blue" };
    expect(readSettings({ ...kept, theme: "light" })).toEqual(kept);
  });

  it("leaves out fields it doesn't know", () => {
    expect(readSettings({ ...DEFAULT_SETTINGS, filter: "mine" })).toEqual(
      DEFAULT_SETTINGS,
    );
  });
});
