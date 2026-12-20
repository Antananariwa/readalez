import { expect, test, type Page } from "@playwright/test";
import { timeLoop, wordDuration } from "../src/core/durations.ts";
import { SAMPLE } from "../src/core/settings.ts";
import { splitText, wordText } from "../src/core/text.ts";
import { DEFAULT_TIMING, DEFAULT_WPM } from "../src/core/timingValues.ts";
import { stopwatch } from "./helpers.ts";

// Pause tuning (issue #19, SPEC.md feature 11): a fold-out in Settings whose
// sliders time the sample word and every book on this device, Copy values
// and Reset pauses.

const back = (page: Page) =>
  page.getByRole("button", { name: "Back", exact: true }).click();

/** Opens Settings and its pause tuning fold-out, closed until then. */
async function openTuning(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Settings" }).click();
  const sentence = page.getByRole("slider", { name: "Sentence end" });
  await expect(sentence).toBeHidden();
  await page.locator("summary", { hasText: "Pause tuning" }).click();
  await expect(sentence).toBeVisible();
}

/** When word `index` starts, counted from the tap on play. */
function startOf(timing: ReturnType<typeof timeLoop>, index: number): number {
  let at = 0;
  for (let i = 0; i < index; i++) {
    at += wordDuration(timing, i, DEFAULT_WPM, i === 0);
  }
  return at;
}

test("the issue's run: raise the sentence end, see it in the sample word and a book, copy, reload and reset", async ({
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

  // Each slider's ? explains it.
  const help = page.locator("#tuning-sentence-help");
  await page.getByRole("button", { name: "About sentence end" }).click();
  await expect(help).toBeVisible();
  await expect(help).toContainText("the last word of a sentence");
  await help.getByRole("button", { name: "OK" }).click();
  await expect(help).toBeHidden();

  await sentence.fill("3");
  await expect(page.locator("output[for=tuning-sentence]")).toHaveText("3×");

  // At 300 wpm, pauses. ends a sentence and shows for 600 ms, not 400.
  const tuned = { ...DEFAULT_TIMING, sentence: 3 };
  const timing = timeLoop(splitText([SAMPLE]), tuned);
  const pauses = timing.words.findIndex((w) => wordText(w) === "pauses.");
  expect(wordDuration(timing, pauses, DEFAULT_WPM)).toBe(600);
  const sample = page.getByRole("region", { name: "Sample" });
  const word = sample.getByTestId("word");
  await sample.getByRole("button", { name: "Play" }).click();
  let advanceTo = stopwatch(page);
  const start = startOf(timing, pauses);
  await advanceTo(start + 20);
  await expect(word).toHaveText("pauses.");
  await advanceTo(start + 580);
  await expect(word).toHaveText("pauses.");
  await advanceTo(start + 620);
  await expect(word).toHaveText(wordText(timing.words[pauses + 1]!));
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
  await back(page);
  await expect(page.getByRole("heading", { name: "Readalez" })).toBeVisible();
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
  await page.getByRole("button", { name: "Reset pauses" }).click();
  await expect(sentence).toHaveValue("2");
  await expect(page.locator("output[for=tuning-sentence]")).toHaveText("2×");
});
