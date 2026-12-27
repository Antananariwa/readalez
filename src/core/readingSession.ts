// Reading sessions (SPEC.md feature 10): what one sitting of reading a book
// leaves behind. A recorder turns playback's events into sessions, which
// src/ui/storage.ts keeps (ADR 0016) and the Finished card totals.

import type { Timing } from "./durations.ts";
import { bookTimeLeft, readingState, type ProgressTable } from "./position.ts";
import { flowProgress, type Flow } from "./readingFlow.ts";
import type { TimingValues } from "./timingValues.ts";

/** What was read at one set speed. */
export interface SpeedShare {
  /** The speed set, in words per minute. */
  wpm: number;
  /** Words read at it, re-reads included; a long word's chunks are one word. */
  words: number;
  /** Milliseconds words played at it. */
  playingMs: number;
}

/** One sitting of reading a book, as it's stored. */
export interface ReadingSession {
  /** The book's ID (`bookId`). With `startedAt`, the session's key. */
  book: string;
  /** When play first started, in ms since 1970. */
  startedAt: number;
  /** When words last stopped playing, in ms since 1970. */
  endedAt: number;
  /** Local time at the start, in minutes ahead of UTC: 60 for UTC+1. */
  utcOffset: number;
  /** One entry per speed words played at, in the order first used. */
  speeds: SpeedShare[];
  /** Letters and digits of the words and chunks read, re-reads included. */
  letters: number;
  /** Words read, each place in the book counted once. */
  distinctWords: number;
  /** How often the reader paused. */
  pauses: number;
  /** How often the reader moved to an earlier word. */
  movesBack: number;
  /** How often the reader moved to a later word. */
  movesForward: number;
  /** `flowProgress` where the session started. */
  startProgress: number;
  /** `flowProgress` where it ended; 1 once finished. */
  endProgress: number;
  /** Milliseconds left in the book at the end, at the last word's speed. */
  timeLeft: number;
  /** The timing values in use (pause tuning). */
  timing: Readonly<TimingValues>;
  /** True when it reached the Finished card. */
  finished: boolean;
}

/** What happens during playback; `index` is a word's index in the book. */
export type PlaybackEvent =
  /** Play starts at word `index`. */
  | { type: "play"; index: number; wpm: number }
  /** The time of the word on screen is up, and word `index` shows. */
  | { type: "next"; index: number; wpm: number }
  /** The reader moves to word `index`, while playing or paused. */
  | { type: "move"; index: number; wpm: number }
  /**
   * The time of the word on screen is up, and none follows: the Finished card
   * shows, or a skipped part has ended and playback stops.
   */
  | { type: "end"; finished: boolean }
  /** The reader pauses. */
  | { type: "pause" }
  /** The reader leaves the book or the app, while playing or paused. */
  | { type: "leave" };

/** The book being read. */
export interface SessionBook {
  /** Its ID (`bookId`). */
  id: string;
  timing: Timing;
  /** `progressTable(timing)`. */
  table: ProgressTable;
  flow: Flow;
}

/** Play after a break longer than this starts a new session. */
export const SESSION_BREAK_MS = 5 * 60_000;

export interface SessionRecorder {
  /** Records what happens at `at`, in ms since 1970: now, except in tests. */
  record(event: PlaybackEvent, at?: number): void;
  /**
   * The sessions recorded so far with a word read, oldest first. While words
   * play, the last one runs up to the latest event.
   */
  sessions(): ReadingSession[];
}

/** A session as it's being recorded. */
interface Recording {
  /**
   * The stored session, without the fields `stored` works out. While words
   * play, `endedAt` is the time up to which playing time is counted.
   */
  session: Omit<ReadingSession, "distinctWords" | "endProgress" | "timeLeft">;
  /** The indices of the words read; of a long word, its last chunk's. */
  read: Set<number>;
  /** The word on screen. */
  index: number;
  /** The speed that word shows at. */
  wpm: number;
}

/** Records the reading sessions of a book, from opening it to closing it. */
export function recordSessions(book: SessionBook): SessionRecorder {
  const { timing, table, flow } = book;
  const ended: ReadingSession[] = [];
  let open: Recording | undefined;
  let playing = false;

  const start = (index: number, wpm: number, at: number): Recording => ({
    session: {
      book: book.id,
      startedAt: at,
      endedAt: at,
      utcOffset: -new Date(at).getTimezoneOffset(),
      speeds: [],
      letters: 0,
      pauses: 0,
      movesBack: 0,
      movesForward: 0,
      startProgress: flowProgress(flow, index),
      timing: timing.values,
      finished: false,
    },
    read: new Set(),
    index,
    wpm,
  });

  /** Counts the word on screen, whose time is up. */
  const countWord = ({ session, read, index, wpm }: Recording): void => {
    const word = timing.words[index]!;
    session.letters += word.letters;
    if (word.continues) return;
    entryFor(session.speeds, wpm).words++;
    read.add(index);
  };

  /** What to store of `recording`. */
  const stored = (recording: Recording): ReadingSession => {
    const { session, read, index, wpm } = recording;
    const { finished } = session;
    // Not `timeLeft`, which is slower: this runs on every save while playing.
    const { progress, left } = readingState(
      timing,
      table,
      index,
      finished,
      flow,
    );
    return {
      ...session,
      speeds: session.speeds.map((entry) => ({ ...entry })),
      distinctWords: read.size,
      endProgress: progress,
      timeLeft: bookTimeLeft(left, wpm),
    };
  };

  /** The open session as it's stored, if a word has been read in it. */
  const openSession = (): ReadingSession[] =>
    open && open.read.size > 0 ? [stored(open)] : [];

  const end = (): void => {
    ended.push(...openSession());
    open = undefined;
  };

  const record = (event: PlaybackEvent, at = Date.now()): void => {
    if (open && playing) {
      const { session, wpm } = open;
      entryFor(session.speeds, wpm).playingMs += at - session.endedAt;
      session.endedAt = at;
    }
    if (event.type === "play") {
      if (open && at - open.session.endedAt > SESSION_BREAK_MS) end();
      open ??= start(event.index, event.wpm, at);
      open.session.endedAt = at;
      playing = true;
    }
    // Moves before the next play belong to no session.
    if (!open) return;
    const { session } = open;
    switch (event.type) {
      case "next":
        countWord(open);
        break;
      case "move":
        if (event.index < open.index) session.movesBack++;
        if (event.index > open.index) session.movesForward++;
        break;
      case "end":
        countWord(open);
        playing = false;
        if (event.finished) {
          session.finished = true;
          end();
        }
        return;
      case "pause":
        session.pauses++;
        playing = false;
        return;
      case "leave":
        playing = false;
        end();
        return;
    }
    // After play, next and move, another word shows.
    open.index = event.index;
    open.wpm = event.wpm;
  };

  return {
    record,
    sessions: () => [...ended, ...openSession()],
  };
}

/** The entry for `wpm`, added to `speeds` if it isn't there yet. */
function entryFor(speeds: SpeedShare[], wpm: number): SpeedShare {
  let entry = speeds.find((one) => one.wpm === wpm);
  if (!entry) {
    entry = { wpm, words: 0, playingMs: 0 };
    speeds.push(entry);
  }
  return entry;
}

export interface SessionTotals {
  words: number;
  playingMs: number;
}

/** Words read and playing time over all of `sessions`. */
export function sessionTotals(
  sessions: readonly Pick<ReadingSession, "speeds">[],
): SessionTotals {
  const totals: SessionTotals = { words: 0, playingMs: 0 };
  for (const { speeds } of sessions) {
    for (const { words, playingMs } of speeds) {
      totals.words += words;
      totals.playingMs += playingMs;
    }
  }
  return totals;
}

/** The real average speed in whole words per minute; 0 with nothing read. */
export function averageSpeed({ words, playingMs }: SessionTotals): number {
  return playingMs === 0 ? 0 : Math.round((words * 60_000) / playingMs);
}
