// Reading sessions (SPEC.md feature 10): what one sitting of reading a book
// leaves behind. A recorder turns playback's events into sessions. Every
// event carries its time, so there is no clock here. src/ui/storage.ts keeps
// the sessions (ADR 0016), and the Finished card shows their totals.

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
  /** Milliseconds words played at it, whole. */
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
  /** Letters and digits of the words read, re-reads included. */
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
  /** Milliseconds left in the book at the end, at the last speed set. */
  timeLeft: number;
  /** The timing values in use (pause tuning). */
  timing: TimingValues;
  /** True when it reached the Finished card. */
  finished: boolean;
}

/**
 * What happens during playback. `at` is a time in milliseconds on any clock
 * that only moves forward, and `index` a word's index in the book.
 */
export type PlaybackEvent =
  /** Play starts at word `index`; `date` is the date and time then. */
  | { type: "play"; at: number; index: number; wpm: number; date: Date }
  /** The time of the word on screen is up, and word `index` shows. */
  | { type: "next"; at: number; index: number }
  /**
   * The time of the word on screen is up, and none follows: the Finished card
   * shows, or a skipped part has ended and playback stops.
   */
  | { type: "end"; at: number; finished: boolean }
  /** The reader pauses. */
  | { type: "pause"; at: number }
  /** The reader moves to word `index`, while playing or paused. */
  | { type: "move"; at: number; index: number }
  /** The speed changes, from the next word on; while playing or paused. */
  | { type: "speed"; at: number; wpm: number }
  /** The app goes to the background, while playing or paused. */
  | { type: "leave"; at: number };

/** The book being read. */
export interface SessionBook {
  /** Its ID (`bookId`). */
  id: string;
  timing: Timing;
  /** `progressTable(timing)`. */
  table: ProgressTable;
  flow: Flow;
}

/** A pause longer than this ends the session. */
export const SESSION_BREAK_MS = 5 * 60_000;

export interface SessionRecorder {
  record(event: PlaybackEvent): void;
  /**
   * The sessions recorded so far with a word read, oldest first. If words
   * are playing, the last one runs up to `at`.
   */
  sessions(at: number): ReadingSession[];
}

export interface SessionTotals {
  words: number;
  playingMs: number;
}

/** A session as it's being recorded. */
interface Open {
  startedAt: number;
  utcOffset: number;
  /** The first play event's `at`, which `startedAt` belongs to. */
  startAt: number;
  startProgress: number;
  speeds: SpeedShare[];
  letters: number;
  /** The indices of the words read; of a chunked word, its last chunk's. */
  read: Set<number>;
  pauses: number;
  movesBack: number;
  movesForward: number;
  /** The word on screen. */
  index: number;
  /** The last speed set, for the next word. */
  wpm: number;
  /** The speed the word on screen shows at. */
  shownWpm: number;
  /** Up to when playing time is counted; null while words aren't playing. */
  countedTo: number | null;
  /** When words last stopped playing. */
  stoppedAt: number;
  finished: boolean;
  /** Set once nothing more belongs to it. */
  closed: boolean;
}

/** Records the reading sessions of `book`, from opening it to closing it. */
export function recordSessions(book: SessionBook): SessionRecorder {
  const { timing, table, flow } = book;
  const all: Open[] = [];

  /** The session that something happening at `at` belongs to, if any. */
  const openAt = (at: number): Open | undefined => {
    const last = all.at(-1);
    if (!last || last.closed) return undefined;
    if (last.countedTo === null && at - last.stoppedAt > SESSION_BREAK_MS) {
      last.closed = true;
      return undefined;
    }
    return last;
  };

  const start = (event: PlaybackEvent & { type: "play" }): Open => {
    const session: Open = {
      startedAt: event.date.getTime(),
      utcOffset: -event.date.getTimezoneOffset(),
      startAt: event.at,
      startProgress: flowProgress(flow, event.index),
      speeds: [],
      letters: 0,
      read: new Set(),
      pauses: 0,
      movesBack: 0,
      movesForward: 0,
      index: event.index,
      wpm: event.wpm,
      shownWpm: event.wpm,
      countedTo: null,
      stoppedAt: event.at,
      finished: false,
      closed: false,
    };
    all.push(session);
    return session;
  };

  /** Counts the playing time up to `at` at the shown word's speed. */
  const count = (session: Open, at: number): void => {
    if (session.countedTo === null) return;
    share(session.speeds, session.shownWpm).playingMs += Math.max(
      at - session.countedTo,
      0,
    );
    session.countedTo = at;
  };

  const stop = (session: Open, at: number): void => {
    count(session, at);
    session.countedTo = null;
    session.stoppedAt = at;
  };

  /** Counts the word on screen, whose time is up. */
  const wordRead = (session: Open): void => {
    const { index } = session;
    // A long word counts with its last chunk, and all its letters with it.
    if (!timing.words[index] || timing.words[index].continues) return;
    let first = index;
    while (timing.words[first - 1]?.continues) first--;
    for (let i = first; i <= index; i++) {
      session.letters += timing.words[i]!.letters;
    }
    share(session.speeds, session.shownWpm).words++;
    session.read.add(index);
  };

  const record = (event: PlaybackEvent): void => {
    if (event.type === "play") {
      const session = openAt(event.at) ?? start(event);
      session.index = event.index;
      session.wpm = event.wpm;
      session.shownWpm = event.wpm;
      session.countedTo = event.at;
      return;
    }
    if (event.type === "speed") {
      const session = openAt(event.at);
      if (session) session.wpm = event.wpm;
      return;
    }
    const session = openAt(event.at);
    if (!session) return;
    const playing = session.countedTo !== null;
    switch (event.type) {
      case "next":
        if (!playing) return;
        count(session, event.at);
        wordRead(session);
        session.index = event.index;
        session.shownWpm = session.wpm;
        return;
      case "end":
        if (!playing) return;
        stop(session, event.at);
        wordRead(session);
        session.finished = event.finished;
        session.closed = event.finished;
        return;
      case "pause":
        if (!playing) return;
        stop(session, event.at);
        session.pauses++;
        return;
      case "move":
        count(session, event.at);
        if (event.index < session.index) session.movesBack++;
        if (event.index > session.index) session.movesForward++;
        session.index = event.index;
        session.shownWpm = session.wpm;
        return;
      case "leave":
        if (playing) stop(session, event.at);
        session.closed = true;
    }
  };

  /** What to store for `session`, with its playing time up to `at`. */
  const stored = (session: Open, at: number): ReadingSession => {
    const speeds = session.speeds.map((entry) => ({ ...entry }));
    let stoppedAt = session.stoppedAt;
    if (session.countedTo !== null) {
      stoppedAt = Math.max(at, session.countedTo);
      share(speeds, session.shownWpm).playingMs +=
        stoppedAt - session.countedTo;
    }
    const { finished, index } = session;
    const { left } = readingState(timing, table, index, finished, flow);
    return {
      book: book.id,
      startedAt: session.startedAt,
      endedAt: Math.round(session.startedAt + stoppedAt - session.startAt),
      utcOffset: session.utcOffset,
      speeds: speeds
        .map(({ playingMs, ...entry }) => ({
          ...entry,
          playingMs: Math.round(playingMs),
        }))
        .filter(({ words, playingMs }) => words > 0 || playingMs > 0),
      letters: session.letters,
      distinctWords: session.read.size,
      pauses: session.pauses,
      movesBack: session.movesBack,
      movesForward: session.movesForward,
      startProgress: session.startProgress,
      endProgress: finished ? 1 : flowProgress(flow, index),
      timeLeft: bookTimeLeft(left, session.wpm),
      timing: { ...timing.values },
      finished,
    };
  };

  return {
    record,
    sessions: (at) =>
      all
        .filter((session) => session.read.size > 0)
        .map((session) => stored(session, at)),
  };
}

/** The entry for `wpm`, added to `speeds` if it isn't there yet. */
function share(speeds: SpeedShare[], wpm: number): SpeedShare {
  let entry = speeds.find((one) => one.wpm === wpm);
  if (!entry) {
    entry = { wpm, words: 0, playingMs: 0 };
    speeds.push(entry);
  }
  return entry;
}

/** Words read and playing time over all of `sessions`. */
export function sessionTotals(
  sessions: readonly ReadingSession[],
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

/** The real average speed in whole words per minute; null with no words read. */
export function averageSpeed({
  words,
  playingMs,
}: SessionTotals): number | null {
  if (words === 0 || playingMs <= 0) return null;
  return Math.round((words * 60_000) / playingMs);
}
