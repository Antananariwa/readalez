import { describe, expect, it } from "vitest";
import { timeWords } from "./durations.ts";
import { progressTable } from "./position.ts";
import { flowProgress, readingFlow, type Part } from "./readingFlow.ts";
import {
  averageSpeed,
  recordSessions,
  sessionTotals,
  type ReadingSession,
  type SessionBook,
  type SpeedShare,
} from "./readingSession.ts";
import { splitText, wordText, type Section } from "./text.ts";
import { timeLeft } from "./timeLeft.ts";
import { DEFAULT_TIMING, type TimingValues } from "./timingValues.ts";

const SECOND = 1000;
const MINUTE = 60 * SECOND;

/** The date and time at which each test's clock starts. */
const START = Date.UTC(2026, 0, 15, 20, 30);
/** The clock's time then: playback's clock doesn't count from 1970. */
const CLOCK_START = 5000;

/** The date `ms` after 1970 on a device at UTC+1, wherever the test runs. */
function localDate(ms: number): Date {
  const date = new Date(ms);
  date.getTimezoneOffset = () => -60;
  return date;
}

function prose(...texts: string[]): Section[] {
  return texts.map((text) => ({ paragraphs: [{ kind: "prose", text }] }));
}

function bookOf(
  sections: readonly Section[],
  parts: readonly Part[] = [],
  values: Readonly<TimingValues> = DEFAULT_TIMING,
): SessionBook {
  const words = splitText(sections);
  const timing = timeWords(words, values);
  return {
    id: "book-1",
    timing,
    table: progressTable(timing),
    flow: readingFlow(words, parts),
  };
}

// Words 0 to 9, with 3, 3, 5, 4, 4, 3, 5, 5, 4 and 3 letters.
const TEN_WORDS = prose("One two three four five six seven eight nine ten.");
const tenWords = bookOf(TEN_WORDS);

// The flow is words 3 to 7 and 11 to 14, so nine words.
const withSkippedParts = bookOf(
  prose(
    "Title page here.", // 0 to 2, skipped
    "It began and went on.", // 3 to 7
    "List of pictures.", // 8 to 10, skipped
    "Then it ended thoughtfully.", // 11 to 14
    "A note.", // 15 and 16, skipped
  ),
  [true, false, true, false, true].map((skipped, section) => ({
    section,
    paragraph: 0,
    skipped,
  })),
);

/** Opens `book` and plays it on a clock that moves only as the test says. */
function open(book: SessionBook = tenWords) {
  const recorder = recordSessions(book);
  let at = CLOCK_START;
  let shown = 0;
  const wait = (ms: number) => {
    at += ms;
  };
  /** The word on screen has shown `ms` more, its time is up, `index` shows. */
  const next = (index: number, ms: number) => {
    wait(ms);
    shown = index;
    recorder.record({ type: "next", at, index });
  };
  const end = (finished: boolean, ms: number) => {
    wait(ms);
    recorder.record({ type: "end", at, finished });
  };
  return {
    wait,
    next,
    play(index: number, wpm = 300) {
      shown = index;
      const date = localDate(START + at - CLOCK_START);
      recorder.record({ type: "play", at, index, wpm, date });
    },
    /** Reads `count` words, `ms` each; the word after them shows. */
    read(count: number, ms: number) {
      for (let i = 0; i < count; i++) next(shown + 1, ms);
    },
    /** The last word's time is up after `ms`, and the Finished card shows. */
    finish: (ms: number) => end(true, ms),
    /** A skipped part's last word's time is up after `ms`. */
    endSkippedPart: (ms: number) => end(false, ms),
    pause: () => recorder.record({ type: "pause", at }),
    move(index: number) {
      shown = index;
      recorder.record({ type: "move", at, index });
    },
    speed: (wpm: number) => recorder.record({ type: "speed", at, wpm }),
    leave: () => recorder.record({ type: "leave", at }),
    sessions: () => recorder.sessions(at),
    /** The one session there is. */
    session(): ReadingSession {
      const sessions = recorder.sessions(at);
      expect(sessions).toHaveLength(1);
      return sessions[0]!;
    },
  };
}

describe("a session's start and end", () => {
  it("leaves paused time out of the playing time", () => {
    const reader = open();
    reader.play(0);
    reader.read(4, 30 * SECOND);
    reader.pause();
    reader.wait(MINUTE);
    reader.play(4);
    reader.read(2, 30 * SECOND);
    reader.pause();
    expect(reader.session()).toMatchObject({
      speeds: [{ wpm: 300, words: 6, playingMs: 3 * MINUTE }],
      pauses: 2,
    });
  });

  it("goes on after a pause of exactly 5 minutes", () => {
    const reader = open();
    reader.play(0);
    reader.read(2, 200);
    reader.pause();
    reader.wait(5 * MINUTE);
    reader.play(2);
    reader.read(1, 200);
    expect(reader.session().speeds).toEqual([
      { wpm: 300, words: 3, playingMs: 600 },
    ]);
  });

  it("ends when a pause is longer than 5 minutes", () => {
    const reader = open();
    reader.play(0);
    reader.read(2, 200);
    reader.pause();
    reader.wait(5 * MINUTE + 1);
    reader.play(2);
    reader.read(1, 200);
    reader.pause();
    expect(reader.sessions()).toMatchObject([
      {
        startedAt: START,
        endedAt: START + 400,
        speeds: [{ wpm: 300, words: 2, playingMs: 400 }],
      },
      {
        startedAt: START + 400 + 5 * MINUTE + 1,
        endedAt: START + 400 + 5 * MINUTE + 1 + 200,
        speeds: [{ wpm: 300, words: 1, playingMs: 200 }],
      },
    ]);
  });

  it("counts the 5 minutes from the pause, not from a move after it", () => {
    const reader = open();
    reader.play(0);
    reader.read(2, 200);
    reader.pause();
    reader.wait(4 * MINUTE);
    reader.move(6);
    reader.wait(2 * MINUTE);
    reader.play(6);
    reader.read(1, 200);
    expect(reader.sessions()).toMatchObject([
      { movesForward: 1 },
      { movesForward: 0 },
    ]);
  });

  it("counts no move made more than 5 minutes into a pause", () => {
    const reader = open();
    reader.play(0);
    reader.read(2, 200);
    reader.pause();
    reader.wait(5 * MINUTE + 1);
    reader.move(6);
    reader.play(6);
    reader.read(1, 200);
    expect(reader.sessions()).toMatchObject([
      { movesForward: 0 },
      { movesForward: 0 },
    ]);
  });

  it("holds the book, the date and time of the start, and its UTC offset", () => {
    const reader = open();
    reader.wait(3 * SECOND);
    reader.play(0);
    reader.read(2, 200);
    reader.pause();
    expect(reader.session()).toMatchObject({
      book: "book-1",
      startedAt: START + 3 * SECOND,
      utcOffset: -localDate(START).getTimezoneOffset(),
    });
    expect(reader.session().utcOffset).toBe(60);
  });

  it("ends when words last stopped, not at a later move", () => {
    const reader = open();
    reader.play(0);
    reader.read(2, 200);
    reader.wait(50);
    reader.pause();
    reader.wait(MINUTE);
    reader.play(2);
    reader.read(1, 200);
    reader.pause();
    const endedAt = START + 450 + MINUTE + 200;
    expect(reader.session().endedAt).toBe(endedAt);
    reader.wait(MINUTE);
    reader.move(0);
    expect(reader.session().endedAt).toBe(endedAt);
  });

  it("isn't kept when no word was read", () => {
    const reader = open();
    expect(reader.sessions()).toEqual([]);
    reader.play(0);
    reader.wait(100);
    expect(reader.sessions()).toEqual([]);
    reader.pause();
    expect(reader.sessions()).toEqual([]);
    reader.leave();
    expect(reader.sessions()).toEqual([]);
  });

  it("isn't kept without words when a session with words follows", () => {
    const reader = open();
    reader.play(0);
    reader.wait(100);
    reader.leave();
    reader.play(0);
    reader.wait(100);
    reader.pause();
    reader.wait(6 * MINUTE);
    reader.play(0);
    reader.read(2, 200);
    expect(reader.session()).toMatchObject({
      startedAt: START + 200 + 6 * MINUTE,
      speeds: [{ wpm: 300, words: 2, playingMs: 400 }],
      pauses: 0,
    });
  });
});

describe("words read", () => {
  it("counts a word paused on and played on once", () => {
    const reader = open();
    reader.play(0);
    reader.read(2, 200);
    reader.wait(100);
    reader.pause();
    reader.wait(SECOND);
    reader.play(2);
    reader.wait(50);
    reader.pause();
    reader.wait(SECOND);
    reader.play(2);
    reader.read(1, 300);
    expect(reader.session()).toMatchObject({
      speeds: [{ wpm: 300, words: 3, playingMs: 400 + 100 + 50 + 300 }],
      letters: 3 + 3 + 5,
      distinctWords: 3,
      pauses: 2,
    });
  });

  it("counts re-reads as words, but not as different words", () => {
    const reader = open();
    reader.play(0);
    reader.read(4, 250);
    reader.move(1);
    reader.read(4, 250);
    reader.pause();
    // Words 0 to 3, then 1 to 4: eight words in two seconds.
    const session = reader.session();
    expect(session).toMatchObject({
      speeds: [{ wpm: 300, words: 8, playingMs: 2000 }],
      letters: 3 + 3 + 5 + 4 + (3 + 5 + 4 + 4),
      distinctWords: 5,
      movesBack: 1,
      movesForward: 0,
    });
    expect(averageSpeed(sessionTotals([session]))).toBe(240);
  });

  it("counts each different word once across moves back and forward", () => {
    const reader = open();
    reader.play(0);
    reader.read(2, 200); // 0 and 1
    reader.move(5);
    reader.read(2, 200); // 5 and 6
    reader.move(1);
    reader.read(2, 200); // 1 and 2
    reader.move(6);
    reader.read(2, 200); // 6 and 7
    expect(reader.session()).toMatchObject({
      speeds: [{ wpm: 300, words: 8, playingMs: 1600 }],
      distinctWords: 6,
      movesBack: 1,
      movesForward: 2,
    });
  });

  it("counts moves while paused, and none as a pause", () => {
    const reader = open();
    reader.play(0);
    reader.read(4, 200);
    reader.pause();
    reader.move(8);
    reader.move(2);
    reader.move(1);
    reader.play(1);
    reader.read(1, 200);
    expect(reader.session()).toMatchObject({
      speeds: [{ wpm: 300, words: 5, playingMs: 1000 }],
      distinctWords: 4,
      pauses: 1,
      movesBack: 2,
      movesForward: 1,
    });
  });

  it("counts the time of a word moved away from, but not the word", () => {
    const reader = open();
    reader.play(0);
    reader.read(2, 200);
    reader.wait(150);
    reader.move(6);
    reader.read(1, 200);
    expect(reader.session()).toMatchObject({
      speeds: [{ wpm: 300, words: 3, playingMs: 400 + 150 + 200 }],
      letters: 3 + 3 + 5,
      distinctWords: 3,
    });
  });

  // "A", "twenty-seven-", "year-old", "man."
  const longWord = bookOf(prose("A twenty-seven-year-old man."));

  it("counts a long word once, with its last chunk", () => {
    expect(longWord.timing.words.map(wordText)).toEqual([
      "A",
      "twenty-seven-",
      "year-old",
      "man.",
    ]);
    const reader = open(longWord);
    reader.play(0);
    reader.read(2, 200);
    expect(reader.session().speeds).toEqual([
      { wpm: 300, words: 1, playingMs: 400 },
    ]);
    reader.read(1, 200);
    expect(reader.session()).toMatchObject({
      speeds: [{ wpm: 300, words: 2, playingMs: 600 }],
      letters: 1 + 18,
      distinctWords: 2,
    });
  });

  it("doesn't count a long word moved away from before its last chunk ends", () => {
    const reader = open(longWord);
    reader.play(0);
    reader.read(2, 200);
    reader.wait(100);
    reader.move(3);
    reader.pause();
    expect(reader.session()).toMatchObject({
      speeds: [{ wpm: 300, words: 1, playingMs: 500 }],
      letters: 1,
      distinctWords: 1,
    });
  });

  it("counts the letters and digits of each word", () => {
    const reader = open(bookOf(prose("“Yes,” he said: 1,000 well-known men.")));
    reader.play(0);
    reader.read(5, 200);
    expect(reader.session().letters).toBe(3 + 2 + 4 + 4 + 9);
  });
});

describe("speeds", () => {
  it("applies a new speed from the next word, and adds to an earlier one", () => {
    const reader = open();
    reader.play(0, 300);
    reader.read(1, 200);
    reader.wait(50);
    reader.speed(600);
    reader.read(1, 150); // the rest of word 1, still at 300
    reader.read(2, 100);
    expect(reader.session().speeds).toEqual([
      { wpm: 300, words: 2, playingMs: 400 },
      { wpm: 600, words: 2, playingMs: 200 },
    ]);
    reader.speed(300);
    reader.read(1, 100); // still at 600
    reader.read(1, 200);
    expect(reader.session().speeds).toEqual([
      { wpm: 300, words: 3, playingMs: 600 },
      { wpm: 600, words: 3, playingMs: 300 },
    ]);
  });

  it("gives no entry to a speed no word played at", () => {
    const reader = open();
    reader.play(0, 300);
    reader.read(1, 200);
    for (const wpm of [310, 320, 330]) reader.speed(wpm);
    reader.read(2, 200); // word 1 at 300, word 2 at 330
    reader.speed(400);
    reader.pause();
    for (const wpm of [410, 420]) reader.speed(wpm);
    expect(reader.session().speeds).toEqual([
      { wpm: 300, words: 2, playingMs: 400 },
      { wpm: 330, words: 1, playingMs: 200 },
    ]);
  });

  it("keeps an entry's speed when play goes on at another after a pause", () => {
    const reader = open();
    reader.play(0, 300);
    reader.read(2, 200);
    reader.pause();
    reader.speed(600);
    reader.play(2, 600);
    reader.read(2, 100);
    expect(reader.session().speeds).toEqual([
      { wpm: 300, words: 2, playingMs: 400 },
      { wpm: 600, words: 2, playingMs: 200 },
    ]);
  });

  it("gives whole milliseconds without adding up rounding errors", () => {
    const reader = open();
    reader.play(0);
    reader.read(9, 100.4);
    reader.pause();
    const { playingMs } = reader.session().speeds[0]!;
    expect(Number.isInteger(playingMs)).toBe(true);
    expect(Math.abs(playingMs - 9 * 100.4)).toBeLessThan(1);
  });
});

describe("how a session stops", () => {
  it("finishes at the Finished card, so starting over is a new session", () => {
    const reader = open();
    reader.play(8);
    reader.read(1, 200);
    reader.finish(1000);
    reader.wait(SECOND);
    reader.move(0);
    reader.play(0);
    reader.read(1, 200);
    reader.pause();
    expect(reader.sessions()).toMatchObject([
      {
        startedAt: START,
        endedAt: START + 1200,
        speeds: [{ wpm: 300, words: 2, playingMs: 1200 }],
        distinctWords: 2,
        pauses: 0,
        movesBack: 0,
        startProgress: 0.8,
        endProgress: 1,
        timeLeft: 0,
        finished: true,
      },
      {
        startedAt: START + 1200 + SECOND,
        speeds: [{ wpm: 300, words: 1, playingMs: 200 }],
        distinctWords: 1,
        movesBack: 0,
        startProgress: 0,
        endProgress: 0.1,
        finished: false,
      },
    ]);
  });

  it("goes on after the end of a skipped part, which isn't a pause", () => {
    const reader = open(withSkippedParts);
    reader.play(15);
    reader.read(1, 200);
    reader.endSkippedPart(1000);
    expect(reader.session()).toMatchObject({
      endedAt: START + 1200,
      speeds: [{ wpm: 300, words: 2, playingMs: 1200 }],
      finished: false,
    });
    reader.wait(MINUTE);
    reader.move(3);
    reader.play(3);
    reader.read(1, 200);
    expect(reader.session()).toMatchObject({
      speeds: [{ wpm: 300, words: 3, playingMs: 1400 }],
      pauses: 0,
      movesBack: 1,
      finished: false,
    });
  });

  it("ends more than 5 minutes after a skipped part has stopped by itself", () => {
    const reader = open(withSkippedParts);
    reader.play(0);
    reader.read(2, 200);
    reader.endSkippedPart(1000);
    reader.wait(5 * MINUTE + 1);
    reader.play(3);
    reader.read(1, 200);
    expect(reader.sessions()).toHaveLength(2);
  });

  it("ends when the app goes to the background while playing", () => {
    const reader = open();
    reader.play(0);
    reader.read(2, 200);
    reader.wait(100);
    reader.leave();
    const left = reader.session();
    expect(left).toMatchObject({
      endedAt: START + 500,
      speeds: [{ wpm: 300, words: 2, playingMs: 500 }],
      pauses: 0,
      finished: false,
    });
    reader.wait(SECOND);
    reader.pause();
    reader.move(6);
    reader.speed(600);
    expect(reader.session()).toEqual(left);

    reader.play(6, 600);
    reader.read(1, 100);
    expect(reader.sessions()).toMatchObject([
      left,
      {
        startedAt: START + 500 + SECOND,
        speeds: [{ wpm: 600, words: 1, playingMs: 100 }],
        pauses: 0,
        movesForward: 0,
      },
    ]);
  });

  it("ends when the app goes to the background while paused", () => {
    const reader = open();
    reader.play(0);
    reader.read(2, 200);
    reader.pause();
    reader.wait(SECOND);
    reader.leave();
    const left = reader.session();
    expect(left).toMatchObject({ endedAt: START + 400, pauses: 1 });
    reader.wait(SECOND);
    reader.pause();
    reader.move(0);
    expect(reader.session()).toEqual(left);

    reader.play(0);
    reader.read(1, 200);
    expect(reader.sessions()).toMatchObject([
      left,
      { startedAt: START + 400 + 2 * SECOND, pauses: 0, movesBack: 0 },
    ]);
  });
});

describe("sessions while words play", () => {
  it("runs up to the time asked for, without disturbing the count", () => {
    const reader = open();
    reader.play(0);
    reader.read(2, 200);
    reader.wait(100);
    const first = reader.session();
    expect(first).toMatchObject({
      endedAt: START + 500,
      speeds: [{ wpm: 300, words: 2, playingMs: 500 }],
    });
    expect(reader.session()).toEqual(first);
    reader.read(1, 100); // the rest of word 2
    reader.pause();
    expect(reader.session()).toMatchObject({
      endedAt: START + 600,
      speeds: [{ wpm: 300, words: 3, playingMs: 600 }],
      distinctWords: 3,
    });
  });

  it("gives sessions that later events don't change", () => {
    const reader = open();
    reader.play(0);
    reader.read(2, 200);
    const earlier = reader.sessions();
    const copy: unknown = JSON.parse(JSON.stringify(earlier));
    reader.move(5);
    reader.speed(600);
    reader.read(2, 200);
    reader.pause();
    reader.move(1);
    reader.leave();
    reader.play(1);
    reader.read(1, 200);
    expect(reader.sessions()).toHaveLength(2);
    expect(earlier).toEqual(copy);
  });
});

describe("progress and time left", () => {
  it("measures from the word on screen at the start and at the end", () => {
    const reader = open();
    reader.play(2);
    reader.read(3, 200);
    reader.pause();
    const session = reader.session();
    expect(session).toMatchObject({ startProgress: 0.2, endProgress: 0.5 });
    // "six" to "nine" at 200 ms, and "ten." at 5 times that.
    expect(session.timeLeft).toBe(4 * 200 + 1000);
    expect(session.timeLeft).toBe(timeLeft(tenWords.timing, 5, 300).book);
    expect(session.timing).toEqual(DEFAULT_TIMING);
  });

  it("ends at the word last moved to, also while paused", () => {
    const reader = open();
    reader.play(0);
    reader.read(5, 200);
    reader.pause();
    reader.move(2);
    const session = reader.session();
    expect(session.endProgress).toBe(0.2);
    expect(session.timeLeft).toBe(timeLeft(tenWords.timing, 2, 300).book);
  });

  it("uses the tuned timing values", () => {
    const tuned = { ...DEFAULT_TIMING, paragraph: 3, longWordLetters: 5 };
    const book = bookOf(TEN_WORDS, [], tuned);
    const reader = open(book);
    reader.play(0);
    reader.read(5, 200);
    reader.pause();
    const session = reader.session();
    // "seven" and "eight" are long words now: 1.3 × 200 ms.
    expect(session.timeLeft).toBe(200 + 260 + 260 + 200 + 600);
    expect(session.timeLeft).toBe(timeLeft(book.timing, 5, 300).book);
    expect(session.timing).toEqual(tuned);
  });

  it("takes time left at the last speed set, also while paused", () => {
    const reader = open();
    reader.play(0, 300);
    reader.read(4, 200);
    reader.speed(600);
    reader.read(1, 200);
    reader.pause();
    // "six" to "nine", and "ten." at 5 times an ordinary word's time.
    expect(reader.session().timeLeft).toBe(4 * 100 + 500);
    reader.speed(200);
    expect(reader.session().timeLeft).toBe(4 * 300 + 1500);
    reader.leave();
    expect(reader.session().timeLeft).toBe(4 * 300 + 1500);
  });

  it("keeps the time left of an ended session when the speed changes", () => {
    // "three" to "nine" at 200 ms, and "ten." at 5 times that.
    const left = 7 * 200 + 1000;

    const paused = open();
    paused.play(0, 300);
    paused.read(2, 200);
    paused.pause();
    paused.wait(5 * MINUTE + 1);
    paused.speed(600);
    expect(paused.session().timeLeft).toBe(left);

    const away = open();
    away.play(0, 300);
    away.read(2, 200);
    away.leave();
    away.speed(600);
    expect(away.session().timeLeft).toBe(left);
  });

  it("changes time left with the speed until 5 minutes into a pause", () => {
    const reader = open();
    reader.play(0, 300);
    reader.read(2, 200);
    reader.pause();
    reader.wait(5 * MINUTE);
    reader.speed(600);
    expect(reader.session().timeLeft).toBe(7 * 100 + 500);
  });

  it("measures the reading flow, without the skipped parts", () => {
    const { timing, flow } = withSkippedParts;
    const reader = open(withSkippedParts);
    reader.play(5);
    reader.read(2, 200);
    reader.next(11, 200); // over the list of pictures
    reader.read(1, 200);
    reader.pause();
    const session = reader.session();
    expect(session.startProgress).toBe(2 / 9);
    expect(session.startProgress).toBe(flowProgress(flow, 5));
    expect(session.endProgress).toBe(6 / 9);
    expect(session.endProgress).toBe(flowProgress(flow, 12));
    // "it", "ended", and "thoughtfully.", long and ending a paragraph.
    expect(session.timeLeft).toBe(200 + 200 + 1.3 * 5 * 200);
    expect(session.timeLeft).toBe(timeLeft(timing, 12, 300, flow).book);
    expect(session.speeds).toEqual([{ wpm: 300, words: 4, playingMs: 800 }]);
  });

  it("measures a skipped part inside the flow as the flow's next word", () => {
    const { timing, flow } = withSkippedParts;
    const reader = open(withSkippedParts);
    reader.play(8);
    reader.read(1, 200);
    reader.pause();
    const session = reader.session();
    expect(session.startProgress).toBe(5 / 9);
    expect(session.endProgress).toBe(5 / 9);
    expect(session.timeLeft).toBe(timeLeft(timing, 11, 300, flow).book);
  });
});

describe("sessionTotals", () => {
  function sessionWith(speeds: SpeedShare[]): ReadingSession {
    return {
      book: "book-1",
      startedAt: START,
      endedAt: START + MINUTE,
      utcOffset: 60,
      speeds,
      letters: 0,
      distinctWords: 0,
      pauses: 0,
      movesBack: 0,
      movesForward: 0,
      startProgress: 0,
      endProgress: 0,
      timeLeft: 0,
      timing: DEFAULT_TIMING,
      finished: false,
    };
  }

  it("adds up the words and playing time of every session and speed", () => {
    const sessions = [
      sessionWith([
        { wpm: 300, words: 10, playingMs: 2500 },
        { wpm: 400, words: 20, playingMs: 4000 },
      ]),
      sessionWith([{ wpm: 300, words: 5, playingMs: 1200 }]),
    ];
    expect(sessionTotals(sessions)).toEqual({ words: 35, playingMs: 7700 });
  });

  it("is zero over no sessions", () => {
    expect(sessionTotals([])).toEqual({ words: 0, playingMs: 0 });
  });
});

describe("averageSpeed", () => {
  it("gives whole words per minute", () => {
    expect(averageSpeed({ words: 500, playingMs: 2 * MINUTE })).toBe(250);
    // 171.4 words per minute.
    expect(averageSpeed({ words: 100, playingMs: 35 * SECOND })).toBe(171);
  });

  it("is null with no words read", () => {
    expect(averageSpeed({ words: 0, playingMs: 0 })).toBeNull();
    expect(averageSpeed({ words: 0, playingMs: 5 * SECOND })).toBeNull();
  });
});
