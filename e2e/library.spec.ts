import { expect, test, type Page } from "@playwright/test";
import { timeWords } from "../src/core/durations.ts";
import { parsePaste } from "../src/core/paste.ts";
import { splitText } from "../src/core/text.ts";
import { formatHours } from "../src/core/readableTime.ts";
import { timeLeft } from "../src/core/timeLeft.ts";
import { DEFAULT_WPM } from "../src/core/timingValues.ts";
import { contrast, group, libraryRows, openCard, ownRows } from "./helpers.ts";

// The library (issues #12 and #13, SPEC.md feature 4): texts stay on the
// device, the library lists them by status, most recently opened first, with
// their progress, and they can be renamed and deleted. Saved positions:
// e2e/positions.spec.ts.

const first = "Marley was dead: to begin with.\n\nThere is no doubt whatever.";
const second = "Mr. Utterson the lawyer was a man.\n\nHe was never lighted.";

const rows = ownRows;

function titles(page: Page) {
  return rows(page).locator(".book-title");
}

/** Pastes `text` on the Add text screen and saves it into the reader. */
async function save(page: Page, text: string, title?: string): Promise<void> {
  await page.getByRole("button", { name: "Add text" }).click();
  await page.getByLabel("Paste text").fill(text);
  if (title !== undefined) await page.getByLabel("Title").fill(title);
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("button", { name: "Play" })).toBeVisible();
}

async function openText(page: Page, title: string): Promise<void> {
  await openCard(
    rows(page).filter({
      has: page.locator(".book-title").getByText(title, { exact: true }),
    }),
  );
}

async function backToLibrary(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Readalez" })).toBeVisible();
}

async function rename(page: Page, from: string, to: string): Promise<void> {
  await page.getByRole("button", { name: `Options for ${from}` }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Title").fill(to);
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(dialog).toBeHidden();
  // The list reloads once the change is stored.
  await expect(titles(page).getByText(to, { exact: true })).toBeVisible();
}

async function remove(page: Page, title: string): Promise<void> {
  await page.getByRole("button", { name: `Options for ${title}` }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Delete…" }).click();
  await expect(dialog.getByRole("heading")).toHaveText(`Delete “${title}”?`);
  await dialog.getByRole("button", { name: "Delete", exact: true }).click();
  await expect(dialog).toBeHidden();
  // The list reloads once the change is stored.
  await expect(titles(page).getByText(title, { exact: true })).toHaveCount(0);
}

test("starts with none of your own, and a saved text opens at its first word and is listed", async ({
  page,
}) => {
  await page.goto("/");
  await expect(libraryRows(page).first()).toBeVisible();
  await expect(rows(page)).toHaveCount(0);
  await save(page, first);
  await expect(page.getByTestId("word")).toHaveText("Marley");
  await backToLibrary(page);
  await expect(titles(page)).toHaveText(["Marley was dead: to begin with."]);
  await page.reload();
  await expect(titles(page)).toHaveText(["Marley was dead: to begin with."]);
});

/** A whole text's time left at the default speed, as the library shows it. */
function wholeTime(text: string): string {
  const timing = timeWords(splitText(parsePaste(text).sections));
  return formatHours(timeLeft(timing, 0, DEFAULT_WPM).book);
}

test("groups texts by status, by last opened, with title, author, progress and time left", async ({
  page,
}) => {
  const monday = new Date("2026-11-02T10:00:00Z");
  const tuesday = new Date("2026-11-03T10:00:00Z");
  const wednesday = new Date("2026-11-04T10:00:00Z");
  await page.clock.install({ time: new Date("2026-11-02T09:00:00Z") });
  await page.goto("/");
  await page.clock.pauseAt(monday);
  await save(page, first, "First");
  await backToLibrary(page);
  await page.clock.pauseAt(tuesday);
  await save(page, second, "Second");
  await backToLibrary(page);
  await seedUnopened(page, "Never opened");
  await page.reload();

  await expect(titles(page)).toHaveText(["Second", "First", "Never opened"]);
  await expect(rows(page).nth(0)).toContainText("Unknown author");
  await expect(group(page, "Reading").locator(".book-title")).toHaveText([
    "Second",
    "First",
  ]);
  await expect(
    group(page, "Not opened").getByRole("button", {
      name: "Never opened",
      exact: true,
    }),
  ).toBeVisible();
  // No finished book, so no group for them.
  await expect(group(page, "Finished")).toHaveCount(0);
  // Nothing read yet: 0% and the whole text's time.
  await expect(rows(page).nth(0).getByTestId("book-progress")).toHaveText("0%");
  await expect(rows(page).nth(0).getByTestId("book-left")).toHaveText(
    wholeTime(second),
  );
  await expect(rows(page).nth(1).getByTestId("book-left")).toHaveText(
    wholeTime(first),
  );
  // Only a book in progress has a progress bar.
  await expect(rows(page).nth(0).getByTestId("book-bar")).toHaveCount(1);
  await expect(rows(page).nth(2).getByTestId("book-bar")).toHaveCount(0);
  // A book stored before #13 shows no progress until it's read.
  await expect(rows(page).nth(2).getByTestId("book-progress")).toHaveCount(0);
  await expect(rows(page).nth(2).getByTestId("book-left")).toHaveCount(0);

  await page.clock.pauseAt(wednesday);
  await openText(page, "First");
  await expect(page.getByTestId("word")).toHaveText("Marley");
  await backToLibrary(page);
  await expect(titles(page)).toHaveText(["First", "Second", "Never opened"]);
});

test("an opened book's bar is filled as far as its progress", async ({
  page,
}) => {
  await page.goto("/");
  await save(page, "One two three. Four five six.");
  await page.getByRole("button", { name: "Next sentence" }).click();
  await backToLibrary(page);
  await expect(rows(page).getByTestId("book-progress")).toHaveText("50%");
  const bar = rows(page).getByTestId("book-bar");
  const filled = await bar.evaluate(
    (el) =>
      el.firstElementChild!.getBoundingClientRect().width /
      el.getBoundingClientRect().width,
  );
  expect(filled).toBeCloseTo(0.5, 2);
});

test("Add text sits between the app name and the settings icon, in one row that fits the screen", async ({
  page,
  hasTouch,
}) => {
  await page.goto("/");
  await expect(libraryRows(page).first()).toBeVisible();
  const box = async (name: string, role: "heading" | "button") =>
    (await page.getByRole(role, { name, exact: true }).boundingBox())!;
  const name = await box("Readalez", "heading");
  const add = await box("Add text", "button");
  const settings = await box("Settings", "button");
  const middle = (b: { y: number; height: number }) => b.y + b.height / 2;
  expect(Math.abs(middle(add) - middle(name))).toBeLessThan(2);
  expect(Math.abs(middle(add) - middle(settings))).toBeLessThan(2);
  expect(add.x).toBeGreaterThanOrEqual(name.x + name.width);
  expect(settings.x).toBeGreaterThanOrEqual(add.x + add.width);
  // Finger-sized where fingers tap, smaller for a mouse.
  expect(add.height).toBeGreaterThanOrEqual(hasTouch ? 44 : 32);
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    ),
  ).toBe(0);
});

test("renaming one text and deleting another both survive a reload", async ({
  page,
}) => {
  await page.goto("/");
  await save(page, first, "First");
  await backToLibrary(page);
  await save(page, second, "Second");
  await backToLibrary(page);

  await rename(page, "First", "A Christmas Carol");
  // Cancel at the confirmation keeps the text.
  await page.getByRole("button", { name: "Options for Second" }).click();
  await page.getByRole("button", { name: "Delete…" }).click();
  await page.getByRole("button", { name: "Cancel" }).click();
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(titles(page)).toHaveText(["Second", "A Christmas Carol"]);
  await remove(page, "Second");
  await expect(titles(page)).toHaveText(["A Christmas Carol"]);

  await page.reload();
  await expect(titles(page)).toHaveText(["A Christmas Carol"]);
});

test("the same text saved twice says it's already there, and Open opens that copy", async ({
  page,
}) => {
  await page.goto("/");
  await save(page, first, "First");
  await backToLibrary(page);
  await page.getByRole("button", { name: "Add text" }).click();
  await page.getByLabel("Paste text").fill(first);
  await page.getByRole("button", { name: "Save" }).click();
  const dialog = page.getByRole("dialog", { name: "Already in your library" });
  await expect(dialog).toContainText("“First” is already in your library.");
  await dialog.getByRole("button", { name: "Open" }).click();
  await expect(page.getByTestId("word")).toHaveText("Marley");
  await backToLibrary(page);
  await expect(titles(page)).toHaveText(["First"]);
});

test("the issue's run: two texts, reopen, rename, reload, delete, reload", async ({
  page,
}) => {
  await page.goto("/");
  await save(page, first, "First");
  await backToLibrary(page);
  await save(page, second, "Second");
  await backToLibrary(page);
  await openText(page, "First");
  await expect(page.getByTestId("word")).toHaveText("Marley");
  await backToLibrary(page);
  await rename(page, "Second", "Jekyll");

  await page.reload();
  await expect(titles(page)).toHaveText(["First", "Jekyll"]);
  await remove(page, "Jekyll");
  await page.reload();
  await expect(titles(page)).toHaveText(["First"]);
});

test("a second text clicked while the first opens doesn't take its place", async ({
  page,
}) => {
  await page.goto("/");
  await save(page, "Alpha beta gamma delta.", "Short");
  await backToLibrary(page);
  await save(page, "One two. Three four. Five six.", "Long");
  await page.getByRole("button", { name: "Next sentence" }).click();
  await backToLibrary(page);
  await expect(titles(page)).toHaveText(["Long", "Short"]);

  // Both in one task, before either has opened.
  await page.evaluate(() => {
    for (const card of document.querySelectorAll("li.card")) {
      const title = card.querySelector(".book-title")!.textContent;
      if (title === "Long" || title === "Short") {
        card.querySelector<HTMLElement>(".continue")!.click();
      }
    }
  });
  await expect(page.getByTestId("word")).toHaveText("Three");
  // Time for the second click's work to finish, which shows nowhere.
  await page.waitForTimeout(500);
  await expect(page.getByTestId("word")).toHaveText("Three");
  await backToLibrary(page);
  await expect(
    rows(page).filter({ hasText: "Short" }).getByTestId("book-progress"),
  ).toHaveText("0%");
});

test("a book's popup shows its details, opens it, and closes with ×, Escape and a click beside it", async ({
  page,
}) => {
  const now = new Date("2026-11-05T10:00:00Z");
  await page.clock.install({ time: new Date("2026-11-02T09:00:00Z") });
  await page.goto("/");
  await page.clock.pauseAt(new Date("2026-11-02T10:00:00Z"));
  await save(page, "One two three. Four five six.", "First");
  await page.getByRole("button", { name: "Next sentence" }).click();
  await backToLibrary(page);
  await page.clock.pauseAt(now);
  await page.reload();

  const title = page.getByRole("button", { name: "First", exact: true });
  const popup = page.getByRole("dialog", { name: "First" });
  await title.click();
  await expect(popup).toContainText("Unknown author");
  await expect(popup).toContainText("50%");
  await expect(popup).toContainText("3 days ago");
  await popup.getByRole("button", { name: "Close" }).click();
  await expect(popup).toBeHidden();

  await title.click();
  await page.keyboard.press("Escape");
  await expect(popup).toBeHidden();
  await expect(title).toBeFocused();

  await title.click();
  await page.mouse.click(2, 2);
  await expect(popup).toBeHidden();

  // Your own books are renamed and deleted from here too.
  await title.click();
  await popup.getByRole("button", { name: "Rename or delete" }).click();
  await expect(page.getByLabel("Title")).toHaveValue("First");
  await page.getByRole("button", { name: "Cancel" }).click();

  await title.click();
  await popup.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByTestId("word")).toHaveText("Four");
});

test("the popup's × stays visible under the mouse", async ({
  page,
  hasTouch,
}) => {
  test.skip(hasTouch, "A touch screen has no pointer to hover with");
  await page.goto("/");
  await libraryRows(page).first().locator(".book").click();
  const close = page.getByRole("button", { name: "Close" });
  await close.hover();
  const { color, background } = await close.evaluate((el) => {
    const style = getComputedStyle(el);
    return { color: style.color, background: style.backgroundColor };
  });
  expect(contrast(color, background)).toBeGreaterThanOrEqual(4.5);
});

test("every card has the same height, and its buttons are finger-sized on a touch screen", async ({
  page,
  hasTouch,
}) => {
  await page.goto("/");
  await save(page, first, "First");
  await backToLibrary(page);
  await save(
    page,
    second,
    "A title much too long for one line of a card, even on a wide screen, so it folds",
  );
  await backToLibrary(page);
  const heights = await libraryRows(page).evaluateAll((cards) => [
    ...new Set(
      cards.map((el) => Math.round(el.getBoundingClientRect().height)),
    ),
  ]);
  expect(heights).toHaveLength(1);
  if (!hasTouch) return;
  const buttons = page.locator(".continue, .options");
  const sizes = await buttons.evaluateAll((all) =>
    all.map((el) => el.getBoundingClientRect()).map((r) => [r.width, r.height]),
  );
  expect(Math.min(...sizes.flat())).toBeGreaterThanOrEqual(43.9);
});

/**
 * Stores a book that was never opened and has no progress, as a book stored
 * before #13 is, straight into IndexedDB (`src/ui/storage.ts`).
 */
async function seedUnopened(page: Page, title: string): Promise<void> {
  await page.evaluate(
    (title) =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open("readalez");
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const tx = db.transaction(["books", "texts"], "readwrite");
          tx.objectStore("books").put({
            id: "seeded",
            title,
            author: "Unknown author",
            addedAt: 0,
          });
          tx.objectStore("texts").put({
            id: "seeded",
            sections: [{ paragraphs: [{ kind: "prose", text: "Seeded." }] }],
          });
          tx.oncomplete = () => {
            db.close();
            resolve();
          };
          tx.onerror = () => reject(tx.error);
        };
      }),
    title,
  );
}
