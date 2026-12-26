import { expect, test, type Page } from "@playwright/test";
import { bookId } from "../src/core/bookId.ts";
import { timeWords, wordDuration } from "../src/core/durations.ts";
import { parsePaste } from "../src/core/paste.ts";
import {
  averageSpeed,
  sessionTotals,
  type ReadingSession,
} from "../src/core/readingSession.ts";
import { splitText } from "../src/core/text.ts";
import { formatDuration, timeLeft } from "../src/core/timeLeft.ts";
import { DEFAULT_WPM } from "../src/core/timingValues.ts";
import { openReader, ownRows, setVisibility } from "./helpers.ts";

// Reading sessions (issue #20, SPEC.md features 7, 8 and 10): stored on the
// device as words play, and totalled on the Finished card. The recording
// rules themselves: src/core/readingSession.test.ts.

const text = "One two three. Four five six. Seven eight nine. Ten.";
const timing = timeWords(splitText(parsePaste(text).sections));

/** Milliseconds the whole text takes from its first word, at 300 wpm. */
const wholeText = timing.words.reduce(
  (ms, _, i) => ms + wordDuration(timing, i, DEFAULT_WPM, i === 0),
  0,
);
/** Words end at a frame, so each time played can be this much longer. */
const FRAME_MS = 20;

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });

async function play(page: Page, ms: number): Promise<void> {
  await button(page, "Play").click();
  await page.clock.runFor(ms);
}

async function readToTheEnd(page: Page): Promise<void> {
  await play(page, wholeText + 1000);
  await expect(page.getByRole("heading", { name: "Finished" })).toBeVisible();
}

/** Every stored session, read straight from IndexedDB. */
function stored(page: Page): Promise<ReadingSession[]> {
  return page.evaluate(
    () =>
      new Promise<ReadingSession[]>((resolve, reject) => {
        const open = indexedDB.open("readalez");
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const all = db
            .transaction("sessions")
            .objectStore("sessions")
            .getAll();
          all.onsuccess = () => {
            db.close();
            resolve(all.result);
          };
          all.onerror = () => reject(all.error);
        };
      }),
  );
}

async function expectTotals(
  page: Page,
  sessions: readonly ReadingSession[],
): Promise<void> {
  const totals = sessionTotals(sessions);
  await expect(page.getByTestId("reading-time")).toHaveText(
    formatDuration(totals.playingMs),
  );
  await expect(page.getByTestId("average-speed")).toHaveText(
    `${averageSpeed(totals)} wpm`,
  );
}

test("the issue's run: one pause and one jump back, read to the Finished card", async ({
  page,
}) => {
  await openReader(page, text);
  // "One two three." ends at 900 ms, and "Four" is on screen at 1000 ms.
  await play(page, 1000);
  await button(page, "Pause").click();
  await page.clock.runFor(60_000);
  await button(page, "Previous sentence").click();
  await expect(page.getByTestId("word")).toHaveText("One");
  await readToTheEnd(page);

  await expect(page.getByTestId("word-count")).toHaveText("10 words");
  await expect.poll(async () => (await stored(page))[0]?.finished).toBe(true);
  const sessions = await stored(page);
  expect(sessions).toHaveLength(1);
  const session = sessions[0]!;
  // Three words, then all ten; the minute paused isn't in the playing time.
  expect(session.speeds).toEqual([
    { wpm: DEFAULT_WPM, words: 13, playingMs: expect.any(Number) },
  ]);
  const { playingMs } = session.speeds[0]!;
  expect(playingMs).toBeGreaterThanOrEqual(1000 + wholeText);
  expect(playingMs).toBeLessThanOrEqual(1000 + wholeText + FRAME_MS);
  expect(session).toMatchObject({
    distinctWords: 10,
    pauses: 1,
    movesBack: 1,
    movesForward: 0,
    startProgress: 0,
    endProgress: 1,
    timeLeft: 0,
  });
  await expectTotals(page, sessions);

  await button(page, "Back to library").click();
  await expect(ownRows(page).getByTestId("book-progress")).toHaveText(
    "Finished",
  );
});

test("a few paragraphs read are stored as a session of that book", async ({
  page,
}) => {
  const paragraphs = "One two three.\n\nFour five six.\n\nSeven eight nine.";
  const { sections } = parsePaste(paragraphs);
  const book = timeWords(splitText(sections));
  await openReader(page, paragraphs);
  // Halfway through "Seven", after two paragraphs.
  const twoParagraphs = [0, 1, 2, 3, 4, 5].reduce(
    (ms, i) => ms + wordDuration(book, i, DEFAULT_WPM, i === 0),
    0,
  );
  await play(page, twoParagraphs + 100);
  await button(page, "Pause").click();
  await expect.poll(async () => (await stored(page))[0]?.pauses).toBe(1);
  const sessions = await stored(page);
  expect(sessions).toHaveLength(1);
  expect(sessions[0]!.book).toBe(bookId(sections));
  expect(sessionTotals(sessions).words).toBe(6);
});

test("a speed changed while paused is saved with the session's time left", async ({
  page,
}) => {
  await openReader(page, text);
  await play(page, 1000);
  await button(page, "Pause").click();
  await button(page, "Faster").click();
  // From "Four", the word on screen.
  await expect
    .poll(async () => (await stored(page))[0]?.timeLeft)
    .toBe(timeLeft(timing, 3, DEFAULT_WPM + 10).book);
});

test("the Finished card adds up every read of the book, also when reopened", async ({
  page,
}) => {
  await openReader(page, text);
  await readToTheEnd(page);
  await button(page, "Start over").click();
  await readToTheEnd(page);
  await expect.poll(async () => (await stored(page)).length).toBe(2);
  const sessions = await stored(page);
  expect(sessionTotals(sessions).words).toBe(20);
  await expectTotals(page, sessions);

  await button(page, "Back to library").click();
  await ownRows(page).locator(".book").click();
  await expect(page.getByRole("heading", { name: "Finished" })).toBeVisible();
  await expectTotals(page, sessions);
});

test("a session is kept when the page goes away while playing", async ({
  page,
}) => {
  await openReader(page, text);
  // Saved at 2 s, when "One two three. Four five six." has ended (1.7 s).
  await play(page, 2500);
  await expect.poll(async () => (await stored(page)).length).toBe(1);
  await page.reload();
  const [session] = await stored(page);
  expect(sessionTotals([session!]).words).toBeGreaterThanOrEqual(6);
  expect(session!.finished).toBe(false);
  expect(session!.pauses).toBe(0);
});

test("hiding the page ends the session, and play starts another", async ({
  page,
}) => {
  await openReader(page, text);
  await play(page, 1000);
  await setVisibility(page, "hidden");
  await expect(button(page, "Play")).toBeVisible();
  await setVisibility(page, "visible");
  await play(page, 1000);
  await button(page, "Pause").click();
  await expect.poll(async () => (await stored(page)).length).toBe(2);
  const [first, second] = await stored(page);
  expect(sessionTotals([first!])).toEqual({ words: 3, playingMs: 1000 });
  expect(first!.pauses).toBe(0);
  expect(second!.pauses).toBe(1);
});

test("the sample word in Settings records no session", async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  await button(page, "Settings").click();
  await play(page, 3000);
  await button(page, "Pause").click();
  await button(page, "Back").click();
  await expect(page.getByRole("heading", { name: "Readalez" })).toBeVisible();
  expect(await stored(page)).toEqual([]);
});

test("deleting a book keeps its sessions, and Delete all data removes them", async ({
  page,
}) => {
  await openReader(page, text);
  await play(page, 1000);
  await button(page, "Back").click();
  await page.getByRole("button", { name: /^Options for / }).click();
  const options = page.getByRole("dialog");
  await options.getByRole("button", { name: "Delete…" }).click();
  await options.getByRole("button", { name: "Delete", exact: true }).click();
  await expect(ownRows(page)).toHaveCount(0);
  expect(await stored(page)).toHaveLength(1);

  await button(page, "Settings").click();
  await button(page, "Delete all data…").click();
  await page
    .getByRole("dialog", { name: "Delete all data?" })
    .getByRole("button", { name: "Delete" })
    .click();
  await expect(page.getByRole("heading", { name: "Readalez" })).toBeVisible();
  expect(await stored(page)).toEqual([]);
});

test("a library stored before sessions keeps its book and place, and records from then on", async ({
  page,
}) => {
  await page.clock.install();
  // The app's origin without the app, which would open the database itself.
  await page.goto("/icon.svg");
  await seedVersion1(page);
  await page.goto("/");
  await expect(ownRows(page).getByTestId("book-progress")).toHaveText("30%");
  await ownRows(page).locator(".book").click();
  await expect(page.getByTestId("word")).toHaveText("Four");
  await play(page, 5000);
  // A book finished with no earlier session shows this one's totals.
  await expect(page.getByRole("heading", { name: "Finished" })).toBeVisible();
  await expect.poll(async () => (await stored(page))[0]?.finished).toBe(true);
  const sessions = await stored(page);
  expect(sessionTotals(sessions).words).toBe(7);
  expect(sessions[0]!.startProgress).toBeCloseTo(0.3);
  await expectTotals(page, sessions);
});

test("a book finished before sessions shows only its word count", async ({
  page,
}) => {
  await page.goto("/icon.svg");
  await seedVersion1(page, true);
  await page.goto("/");
  await ownRows(page).locator(".book").click();
  await expect(page.getByTestId("word-count")).toHaveText("10 words");
  await expect(page.getByTestId("reading-time")).toHaveCount(0);
  await expect(page.getByTestId("average-speed")).toHaveCount(0);
});

/**
 * Stores `text`, stopped at "Four" or finished, in a database at version 1,
 * as the app made it before #20 (`src/ui/storage.ts`).
 */
async function seedVersion1(page: Page, finished = false): Promise<void> {
  await page.evaluate(
    ({ text, finished }) =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open("readalez", 1);
        open.onerror = () => reject(open.error);
        open.onupgradeneeded = () => {
          open.result.createObjectStore("books", { keyPath: "id" });
          open.result.createObjectStore("texts", { keyPath: "id" });
        };
        open.onsuccess = () => {
          const db = open.result;
          const tx = db.transaction(["books", "texts"], "readwrite");
          tx.objectStore("books").put({
            id: "seeded",
            title: "Seeded",
            author: "Unknown author",
            addedAt: 0,
            openedAt: 0,
            reading: {
              position: { section: 0, paragraph: 0, word: 3 },
              finished,
              progress: finished ? 1 : 0.3,
              left: finished ? [] : [[1, 7]],
            },
          });
          tx.objectStore("texts").put({
            id: "seeded",
            sections: [{ paragraphs: [{ kind: "prose", text }] }],
            chapters: [],
            parts: [],
          });
          tx.oncomplete = () => {
            db.close();
            resolve();
          };
          tx.onerror = () => reject(tx.error);
        };
      }),
    { text, finished },
  );
}
