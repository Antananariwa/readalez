import { expect, test, type Page } from "@playwright/test";
import { BUILT_IN_BOOKS } from "../src/core/builtInBooks.ts";
import { timeWords, wordDuration } from "../src/core/durations.ts";
import { storyOfTheDoor } from "../src/core/fixtures/storyOfTheDoor.ts";
import { parsePaste } from "../src/core/paste.ts";
import { bookTimeLeft } from "../src/core/position.ts";
import { SAMPLE } from "../src/core/settings.ts";
import { splitText, wordText } from "../src/core/text.ts";
import { formatDuration } from "../src/core/timeLeft.ts";
import { DEFAULT_WPM } from "../src/core/timingValues.ts";
import {
  FOCUS_POINT,
  contrast,
  measure,
  openReader,
  ownRows,
  stopwatch,
} from "./helpers.ts";

// Settings (issue #18, SPEC.md feature 8): the default speed, the highlight
// colour, the theme and the text size, kept across reloads, and Delete all
// data. Also feature 5's checks that need the text size and highlight.

const rows = (page: Page) =>
  page.getByRole("list", { name: "Library" }).getByRole("listitem");

const row = (page: Page, title: string) =>
  rows(page).filter({
    has: page.locator(".book-title").getByText(title, { exact: true }),
  });

const jekyll = BUILT_IN_BOOKS.find((book) =>
  book.title.startsWith("The Strange Case of Dr. Jekyll"),
)!;

async function openSettings(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Settings" }).click();
  await expect(page.getByRole("heading", { name: "Settings" })).toBeVisible();
}

async function backToLibrary(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Readalez" })).toBeVisible();
}

function choice(page: Page, group: string, name: string) {
  return page
    .getByRole("group", { name: group })
    .getByRole("button", { name, exact: true });
}

async function choose(page: Page, group: string, name: string) {
  await choice(page, group, name).click();
  await expect(choice(page, group, name)).toHaveAttribute(
    "aria-pressed",
    "true",
  );
}

/** Steps the default speed in Settings from 300 wpm to `wpm`. */
async function setSpeed(page: Page, wpm: number): Promise<void> {
  const button = wpm > DEFAULT_WPM ? "Faster" : "Slower";
  for (let i = 0; i < Math.abs(wpm - DEFAULT_WPM) / 10; i++) {
    await page.getByRole("button", { name: button }).click();
  }
  await expect(page.getByTestId("default-speed")).toHaveText(`${wpm} wpm`);
}

/** Opens Settings, runs `change`, and goes back to the library. */
function inSettings(change: (page: Page) => Promise<void>) {
  return async (page: Page) => {
    await openSettings(page);
    await change(page);
    await backToLibrary(page);
  };
}

function background(page: Page): Promise<string> {
  return page.evaluate(
    () => getComputedStyle(document.documentElement).backgroundColor,
  );
}

/** The colours of the focus letter and of the rest of the word on screen. */
function wordColours(page: Page): Promise<{ focus: string; text: string }> {
  return page.evaluate(() => ({
    focus: getComputedStyle(document.querySelector("[data-testid=focus]")!)
      .color,
    text: getComputedStyle(document.querySelector(".after")!).color,
  }));
}

const WHITE = "rgb(255, 255, 255)";
const DARK = "rgb(18, 18, 18)";

test("every setting survives a reload, and the reader opens with them", async ({
  page,
}) => {
  await page.goto("/");
  await openSettings(page);
  await setSpeed(page, 450);
  await choose(page, "Theme", "Dark");
  await choose(page, "Highlight colour", "Blue");
  await choose(page, "Text size", "40 px");

  await page.reload();
  await expect(page.getByRole("heading", { name: "Readalez" })).toBeVisible();
  expect(await background(page)).toBe(DARK);
  await openSettings(page);
  await expect(page.getByTestId("default-speed")).toHaveText("450 wpm");
  for (const [group, name] of [
    ["Theme", "Dark"],
    ["Highlight colour", "Blue"],
    ["Text size", "40 px"],
  ] as const) {
    await expect(choice(page, group, name)).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  }

  await backToLibrary(page);
  await page.getByRole("button", { name: "Add text" }).click();
  await page.getByLabel("Paste text").fill("One two three.");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByTestId("speed")).toHaveText("450 wpm");
  expect(await background(page)).toBe(DARK);
  // Blue's dark-theme shade, #56b4e9.
  expect((await wordColours(page)).focus).toBe("rgb(86, 180, 233)");
  expect((await measure(page)).fontSize).toBe(40);
});

test("every book opens at the default speed, and the reader's buttons change it only until you leave", async ({
  page,
}) => {
  await page.goto("/");
  await openSettings(page);
  await setSpeed(page, 600);
  await backToLibrary(page);
  // Time left in the library is at the default speed (SPEC.md feature 6).
  await expect(row(page, jekyll.title).getByTestId("book-left")).toHaveText(
    formatDuration(bookTimeLeft(jekyll.reading.left, 600)),
  );

  await page.getByRole("button", { name: "Add text" }).click();
  await page.getByLabel("Paste text").fill("One two three. Four five six.");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByTestId("speed")).toHaveText("600 wpm");
  await page.getByRole("button", { name: "Faster" }).click();
  await expect(page.getByTestId("speed")).toHaveText("610 wpm");

  await backToLibrary(page);
  await ownRows(page).locator(".book").click();
  await expect(page.getByTestId("speed")).toHaveText("600 wpm");
  await backToLibrary(page);
  await openSettings(page);
  await expect(page.getByTestId("default-speed")).toHaveText("600 wpm");
});

test("the theme follows the system until it's set to light or dark", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  expect(await background(page)).toBe(WHITE);
  await page.emulateMedia({ colorScheme: "dark" });
  expect(await background(page)).toBe(DARK);

  await openSettings(page);
  await choose(page, "Theme", "Light");
  expect(await background(page)).toBe(WHITE);
  await page.reload();
  expect(await background(page)).toBe(WHITE);

  await page.emulateMedia({ colorScheme: "light" });
  await openSettings(page);
  await choose(page, "Theme", "Dark");
  expect(await background(page)).toBe(DARK);
  await page.reload();
  expect(await background(page)).toBe(DARK);

  await openSettings(page);
  await choose(page, "Theme", "System");
  expect(await background(page)).toBe(WHITE);
  await page.emulateMedia({ colorScheme: "dark" });
  expect(await background(page)).toBe(DARK);
});

test("Delete all data leaves only the built-in books, at 0%, and the default settings", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await openSettings(page);
  await setSpeed(page, 500);
  await choose(page, "Theme", "Dark");
  await choose(page, "Highlight colour", "Off");
  await choose(page, "Text size", "24 px");
  await backToLibrary(page);

  // An own text, read halfway.
  await page.getByRole("button", { name: "Add text" }).click();
  await page.getByLabel("Paste text").fill("One two three. Four five six.");
  await page.getByRole("button", { name: "Save" }).click();
  await page.getByRole("button", { name: "Next sentence" }).click();
  await backToLibrary(page);
  await expect(ownRows(page).getByTestId("book-progress")).toHaveText("50%");

  // A built-in book, opened.
  await row(page, jekyll.title).locator(".book").click();
  await expect(page.getByRole("button", { name: "Play" })).toBeVisible({
    timeout: 30_000,
  });
  await backToLibrary(page);
  await expect(row(page, jekyll.title)).toContainText("Opened");

  // Cancel changes nothing.
  await openSettings(page);
  await page.getByRole("button", { name: "Delete all data…" }).click();
  const dialog = page.getByRole("dialog", { name: "Delete all data?" });
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByTestId("default-speed")).toHaveText("500 wpm");

  await page.getByRole("button", { name: "Delete all data…" }).click();
  await dialog.getByRole("button", { name: "Delete" }).click();
  await expect(page.getByRole("heading", { name: "Readalez" })).toBeVisible();

  // Checked again after a reload, so it's the stored data, not the screen.
  for (const reload of [false, true]) {
    if (reload) await page.reload();
    await expect(rows(page)).toHaveCount(BUILT_IN_BOOKS.length);
    await expect(ownRows(page)).toHaveCount(0);
    for (const progress of await rows(page)
      .getByTestId("book-progress")
      .all()) {
      await expect(progress).toHaveText("0%");
    }
    await expect(row(page, jekyll.title)).toContainText("Not opened yet");
    expect(await background(page)).toBe(WHITE);
    await openSettings(page);
    await expect(page.getByTestId("default-speed")).toHaveText("300 wpm");
    for (const [group, name] of [
      ["Theme", "System"],
      ["Highlight colour", "Red"],
      ["Text size", "36 px"],
    ] as const) {
      await expect(choice(page, group, name)).toHaveAttribute(
        "aria-pressed",
        "true",
      );
    }
    await backToLibrary(page);
  }
});

test("Delete all data still finishes when the browser blocks localStorage", async ({
  page,
}) => {
  // A browser that blocks storage throws on any use of localStorage (MDN,
  // Window.localStorage), so no settings were stored to remove.
  await page.addInitScript(() => {
    Storage.prototype.removeItem = () => {
      throw new DOMException("Blocked", "SecurityError");
    };
  });
  await page.goto("/");
  await openSettings(page);
  await choose(page, "Theme", "Dark");
  await page.getByRole("button", { name: "Delete all data…" }).click();
  await page
    .getByRole("dialog", { name: "Delete all data?" })
    .getByRole("button", { name: "Delete" })
    .click();
  await expect(page.getByRole("heading", { name: "Readalez" })).toBeVisible();
  await openSettings(page);
  await expect(choice(page, "Theme", "System")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

/** Three paragraphs of Jekyll and Hyde (public domain), 73 words. */
const threeParagraphs = storyOfTheDoor.paragraphs
  .slice(5, 8)
  .map((p) => (p.kind === "verse" ? p.lines.join("\n") : p.text))
  .join("\n\n");

for (const theme of ["Light", "Dark"] as const) {
  for (const size of ["24 px", "40 px"] as const) {
    test(`the focus letter and the ticks stay on the focus point over 50 words at ${size}, ${theme.toLowerCase()} theme`, async ({
      page,
    }) => {
      const timing = timeWords(splitText(parsePaste(threeParagraphs).sections));
      await openReader(
        page,
        threeParagraphs,
        inSettings(async (page) => {
          await choose(page, "Theme", theme);
          await choose(page, "Text size", size);
        }),
      );
      await page.getByRole("button", { name: "Play" }).click();
      const advanceTo = stopwatch(page);
      const word = page.getByTestId("word");
      const centres: number[] = [];
      const sizes: number[] = [];
      let frame = { left: 0, right: 0 };
      let start = 0;
      for (let i = 0; i < 50; i++) {
        const duration = wordDuration(timing, i, DEFAULT_WPM, i === 0);
        await advanceTo(start + duration / 2);
        await expect(word).toHaveText(wordText(timing.words[i]!));
        const measures = await measure(page);
        centres.push(measures.focus, ...measures.ticks);
        sizes.push(measures.fontSize);
        frame = measures.frame;
        start += duration;
      }
      // Words shown whole at the chosen size; a word too wide shrinks.
      expect(Math.max(...sizes)).toBe(parseInt(size));
      const point = frame.left + FOCUS_POINT * (frame.right - frame.left);
      for (const centre of centres) {
        expect(Math.abs(centre - point)).toBeLessThanOrEqual(1);
      }
    });
  }
}

test("with the highlight off, the focus letter has the text colour and stays in place", async ({
  page,
}) => {
  await openReader(
    page,
    "Marley was dead: to begin with. There is no doubt.",
    inSettings((page) => choose(page, "Highlight colour", "Off")),
  );
  const colours = await wordColours(page);
  expect(colours.focus).toBe(colours.text);
  const { focus, frame } = await measure(page);
  const point = frame.left + FOCUS_POINT * (frame.right - frame.left);
  expect(Math.abs(focus - point)).toBeLessThanOrEqual(1);
});

test("each highlight colour has at least 3:1 contrast against the background in both themes", async ({
  page,
}) => {
  // WCAG's extremes, as a check of the helper.
  expect(contrast("rgb(0, 0, 0)", WHITE)).toBeCloseTo(21);
  await page.goto("/");
  await openSettings(page);
  const sample = page.getByRole("region", { name: "Sample" });
  for (const theme of ["Light", "Dark"]) {
    await choose(page, "Theme", theme);
    for (const colour of ["Red", "Orange", "Green", "Blue"]) {
      await choose(page, "Highlight colour", colour);
      const focus = await sample
        .getByTestId("focus")
        .evaluate((el) => getComputedStyle(el).color);
      const ratio = contrast(focus, await background(page));
      expect(ratio, `${colour} in the ${theme} theme`).toBeGreaterThanOrEqual(
        3,
      );
    }
  }
});

test.describe("in a 375-px-wide viewport", () => {
  test.use({ viewport: { width: 375, height: 667 } });

  test("at the largest text size, a word too wide for the frame shrinks to fit, whole", async ({
    page,
  }) => {
    await openReader(
      page,
      "comprehension WWWWWWWWWWWWW,”",
      inSettings((page) => choose(page, "Text size", "40 px")),
    );
    const word = page.getByTestId("word");
    await expect(word).toHaveText("comprehension");
    const first = await measure(page);

    await page.getByRole("button", { name: "Play" }).click();
    await page.clock.runFor(700);
    await page.getByRole("button", { name: "Pause" }).click();
    await expect(word).toHaveText("WWWWWWWWWWWWW,”");
    const wide = await measure(page);
    expect(wide.fontSize).toBeLessThan(40);
    expect(wide.word.left).toBeGreaterThanOrEqual(wide.frame.left);
    expect(wide.word.right).toBeLessThanOrEqual(wide.frame.right);
    expect(Math.abs(wide.focus - first.focus)).toBeLessThanOrEqual(1);
  });
});

test("the sample word plays round and round at the default speed", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
  await page.goto("/");
  await page.clock.pauseAt(new Date("2026-01-01T00:01:00Z"));
  await openSettings(page);
  await setSpeed(page, 600);
  const sample = page.getByRole("region", { name: "Sample" });
  const word = sample.getByTestId("word");
  await expect(word).toHaveText("reading");

  await sample.getByRole("button", { name: "Play" }).click();
  const advanceTo = stopwatch(page);
  // At 600 wpm, the first word after play shows for 1.5 × 100 ms.
  await advanceTo(120);
  await expect(word).toHaveText("reading");
  await advanceTo(180);
  await expect(word).toHaveText("these");

  // Every word in turn, then the first again, still playing. Each word
  // shows for at least 100 ms, so a look every 50 ms sees them all.
  const words = splitText([SAMPLE]).map(wordText);
  const seen = ["reading", "these"];
  for (let at = 230; seen.length <= words.length && at < 10_000; at += 50) {
    await advanceTo(at);
    const text = (await word.textContent()) ?? "";
    if (text !== seen.at(-1)) seen.push(text);
  }
  expect(seen).toEqual([...words, "reading"]);
  await expect(sample.getByRole("button", { name: "Pause" })).toBeVisible();
});

test("a ? opens a popup that OK closes", async ({ page }) => {
  await page.goto("/");
  await openSettings(page);
  const popup = page.locator("#speed-help");
  await expect(popup).toBeHidden();
  await page.getByRole("button", { name: "About default speed" }).click();
  await expect(popup).toBeVisible();
  await expect(popup).toContainText("Every book opens at this speed.");
  await popup.getByRole("button", { name: "OK" }).click();
  await expect(popup).toBeHidden();
});
