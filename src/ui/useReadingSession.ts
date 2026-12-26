// Records the reading sessions of an open book (SPEC.md feature 10): hands
// playback's events to core's recorder, and gives out the sessions to save
// and the Finished card's totals.

import { useCallback, useState } from "react";
import {
  recordSessions,
  sessionTotals,
  type PlaybackEvent,
  type ReadingSession,
  type SessionBook,
  type SessionTotals,
} from "../core/readingSession.ts";

export interface SessionControls {
  /** For `usePlayback`, and for the app going to the background. */
  onEvent: (event: PlaybackEvent) => void;
  /** The latest session so far, for saving; undefined with no word read. */
  latest: () => ReadingSession | undefined;
  /** All the book's sessions, as of the last time words ran out. */
  totals: SessionTotals;
}

/**
 * Records `book` from the first render until unmounted. `earlier` holds the
 * sessions stored when the book was opened.
 */
export function useReadingSession(
  book: SessionBook,
  earlier: readonly ReadingSession[],
): SessionControls {
  const [recorder] = useState(() => recordSessions(book));
  const [totals, setTotals] = useState(() => sessionTotals(earlier));
  const onEvent = useCallback(
    (event: PlaybackEvent) => {
      recorder.record(event);
      if (event.type === "end") {
        setTotals(sessionTotals([...earlier, ...recorder.sessions(event.at)]));
      }
    },
    [recorder, earlier],
  );
  const latest = useCallback(
    () => recorder.sessions(performance.now()).at(-1),
    [recorder],
  );
  return { onEvent, latest, totals };
}
