import { expect, type Locator, type Page } from "@playwright/test";

// Helpers shared by the reader's tests. Playwright's clock drives
// requestAnimationFrame and performance.now(), so word changes are checked
// at exact times.

/**
 * Moves the paused clock on to `at` ms after it was made, so a test can
 * check what shows at times counted from the tap that started playing.
 */
export function stopwatch(page: Page): (at: number) => Promise<void> {
  let now = 0;
  return async (at) => {
    await page.clock.runFor(at - now);
    now = at;
  };
}

/** Opens the library, then the Add text screen. */
export async function goToAddText(page: Page): Promise<void> {
  await page.goto("/");
  await page.getByRole("button", { name: "Add text" }).click();
}

/**
 * Opens the reader on `text` with the page's clock paused. `setup` runs in
 * the library first, such as to change settings.
 */
export async function openReader(
  page: Page,
  text: string,
  setup?: (page: Page) => Promise<void>,
): Promise<void> {
  await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
  await page.goto("/");
  await page.clock.pauseAt(new Date("2026-01-01T00:01:00Z"));
  if (setup) await setup(page);
  await page.getByRole("button", { name: "Add text" }).click();
  await page.getByLabel("Paste text").fill(text);
  await page.getByRole("button", { name: "Save" }).click();
  // Saving stores the text first, so the reader opens a moment later.
  await expect(page.getByRole("button", { name: "Play" })).toBeVisible();
}

/** One of the library's groups, by its heading (SPEC.md feature 4). */
export function group(
  page: Page,
  name: "Reading" | "Finished" | "Not opened",
): Locator {
  return page.getByRole("list", { name: new RegExp(`^${name} \\d+$`) });
}

/** Every book's card in the library, whatever its group. */
export function libraryRows(page: Page): Locator {
  return page.locator("li.card");
}

/**
 * The library's cards for your own books, leaving out the built-in books
 * listed from the first visit (SPEC.md feature 3): those have no options
 * button, since they can't be renamed or deleted.
 */
export function ownRows(page: Page): Locator {
  return libraryRows(page).filter({
    has: page.getByRole("button", { name: /^Options for / }),
  });
}

/** Opens a card's book in the reader with its Start or Continue button. */
export function openCard(card: Locator): Promise<void> {
  return card.getByRole("button", { name: /^(Start|Continue) / }).click();
}

/** Stands in for the page being hidden or shown, by faking its state. */
export function setVisibility(
  page: Page,
  state: "hidden" | "visible",
): Promise<void> {
  return page.evaluate((state) => {
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      get: () => state,
    });
    Object.defineProperty(document, "hidden", {
      configurable: true,
      get: () => state === "hidden",
    });
    document.dispatchEvent(new Event("visibilitychange"));
  }, state);
}

export interface Measures {
  focus: number;
  ticks: number[];
  fontSize: number;
  word: { left: number; right: number };
  frame: { left: number; right: number };
}

/** The focus point, as a share of the frame's width (SPEC.md feature 5). */
export const FOCUS_POINT = 0.44;

/** Centres of the focus letter and the ticks, and the word's extent. */
export function measure(page: Page): Promise<Measures> {
  return page.evaluate(() => {
    const rect = (testId: string) =>
      document
        .querySelector(`[data-testid=${testId}]`)!
        .getBoundingClientRect();
    const centre = (r: DOMRect) => r.left + r.width / 2;
    const before = document.querySelector(".before")!.getBoundingClientRect();
    const after = document.querySelector(".after")!.getBoundingClientRect();
    const line = document.querySelector(".frame-line")!.getBoundingClientRect();
    return {
      focus: centre(rect("focus")),
      ticks: [...document.querySelectorAll("[data-testid=tick]")].map((t) =>
        centre(t.getBoundingClientRect()),
      ),
      fontSize: parseFloat(
        getComputedStyle(document.querySelector("[data-testid=word]")!)
          .fontSize,
      ),
      word: { left: before.left, right: after.right },
      frame: { left: line.left, right: line.right },
    };
  });
}

/**
 * The contrast ratio of two CSS colours in `rgb()` form, as WCAG 2.2 defines
 * it: https://www.w3.org/TR/WCAG22/#dfn-contrast-ratio
 */
export function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light! + 0.05) / (dark! + 0.05);
}

/** WCAG 2.2's relative luminance: https://www.w3.org/TR/WCAG22/#dfn-relative-luminance */
function luminance(colour: string): number {
  const [r, g, b] = (colour.match(/\d+(\.\d+)?/g) ?? [])
    .slice(0, 3)
    .map((n) => Number(n) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}
