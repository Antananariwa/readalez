import { expect, test, type Page } from "@playwright/test";
import { timeWords, wordDuration } from "../src/core/durations.ts";
import { splitText, wordText } from "../src/core/text.ts";
import { DEFAULT_TIMING, DEFAULT_WPM } from "../src/core/timingValues.ts";
import { TUNING_SAMPLE } from "../src/core/tuningSample.ts";
import { stopwatch } from "./helpers.ts";

// The tuning screen (issue #19, SPEC.md feature 11): its sliders time the
// sample and every book on this device, Copy values and Reset.

const back = (page: Page) =>
  page.getByRole("button", { name: "Back", exact: true }).click();

async function openTuning(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Settings" }).click();
  await page.getByRole("button", { name: "About", exact: true }).click();
  await page.getByRole("button", { name: "Tuning" }).click();
  await expect(page.getByRole("heading", { name: "Tuning" })).toBeVisible();
}

/** Goes back from the tuning screen through About and Settings. */
async function tuningToLibrary(page: Page): Promise<void> {
  for (const heading of ["About", "Settings", "Readalez"]) {
    await back(page);
    await expect(page.getByRole("heading", { name: heading })).toBeVisible();
  }
}

/** When word `index` starts, counted from the tap on play. */
function startOf(timing: ReturnType<typeof timeWords>, index: number): number {
  let at = 0;
  for (let i = 0; i < index; i++) {
    at += wordDuration(timing, i, DEFAULT_WPM, i === 0);
  }
  return at;
}

test("the issue's run: raise the sentence end, see it in the sample and a book, copy, reload and reset", async ({
  page,
}) => {
  // Copy values goes through this stand-in: Playwright's clipboard
  // permissions differ between browsers.
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (text: string) => {
          localStorage.setItem("copied", text);
        },
      },
    });
  });
  await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
  await page.goto("/");
  await page.clock.pauseAt(new Date("2026-01-01T00:01:00Z"));

  await openTuning(page);
  const sentence = page.getByRole("slider", { name: "Sentence end" });
  await expect(sentence).toHaveValue("2");
  await sentence.fill("3");
  await expect(page.locator("output[for=tuning-sentence]")).toHaveText("3×");

  // At 300 wpm, feet!” ends a sentence and shows for 600 ms, not 400.
  const tuned = { ...DEFAULT_TIMING, sentence: 3 };
  const timing = timeWords(splitText([TUNING_SAMPLE]), tuned);
  const feet = timing.words.findIndex((w) => wordText(w) === "feet!”");
  expect(wordDuration(timing, feet, DEFAULT_WPM)).toBe(600);
  const sample = page.getByRole("region", { name: "Sample" });
  const word = sample.getByTestId("word");
  await sample.getByRole("button", { name: "Play" }).click();
  let advanceTo = stopwatch(page);
  const start = startOf(timing, feet);
  await advanceTo(start + 20);
  await expect(word).toHaveText("feet!”");
  await advanceTo(start + 580);
  await expect(word).toHaveText("feet!”");
  await advanceTo(start + 620);
  await expect(word).toHaveText(wordText(timing.words[feet + 1]!));
  await sample.getByRole("button", { name: "Pause" }).click();

  await page.getByRole("button", { name: "Copy values" }).click();
  await expect(page.getByText("Copied.")).toBeVisible();
  const copied = await page.evaluate(() => localStorage.getItem("copied"));
  expect(JSON.parse(copied!)).toEqual({ wpm: DEFAULT_WPM, ...tuned });

  // The values survive a reload, and a book opened after it uses them.
  await page.reload();
  await page.clock.pauseAt(new Date("2026-01-01T00:02:00Z"));
  await openTuning(page);
  await expect(sentence).toHaveValue("3");
  await tuningToLibrary(page);
  await page.getByRole("button", { name: "Add text" }).click();
  await page.getByLabel("Paste text").fill("One two. Three four.");
  await page.getByRole("button", { name: "Save" }).click();
  const reader = page.getByTestId("word");
  await expect(reader).toHaveText("One");
  await page.getByRole("button", { name: "Play" }).click();
  advanceTo = stopwatch(page);
  // One shows for 1.5 × 200 ms as the first word after play; two. for 3×.
  await advanceTo(320);
  await expect(reader).toHaveText("two.");
  await advanceTo(880);
  await expect(reader).toHaveText("two.");
  await advanceTo(920);
  await expect(reader).toHaveText("Three");
  await page.getByRole("button", { name: "Pause" }).click();
  await back(page);
  await expect(page.getByRole("heading", { name: "Readalez" })).toBeVisible();

  await openTuning(page);
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(sentence).toHaveValue("2");
  await expect(page.locator("output[for=tuning-sentence]")).toHaveText("2×");
});
