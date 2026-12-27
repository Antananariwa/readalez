import { useCallback, useEffect, useMemo, useState } from "react";
import { chapterText, chapterTexts, wordCount } from "../core/chapterText.ts";
import type { Timing } from "../core/durations.ts";
import type { Chapter } from "../core/epub.ts";
import {
  chapterAt,
  chapterBounds,
  entryAt,
  firstWordAt,
  flowOrdinal,
  skippedEntries,
  type Flow,
  type Part,
} from "../core/readingFlow.ts";
import {
  sessionTotals,
  type ReadingSession,
  type SessionRecorder,
} from "../core/readingSession.ts";
import type { Section } from "../core/text.ts";
import {
  formatDuration,
  lookUpTimeLeft,
  timeLeftTable,
} from "../core/timeLeft.ts";
import ChapterList from "./ChapterList.tsx";
import FinishedCard from "./FinishedCard.tsx";
import PausedText from "./PausedText.tsx";
import ProgressBar from "./ProgressBar.tsx";
import { usePlayback, type PlaybackControls } from "./usePlayback.ts";
import RepeatButton from "./RepeatButton.tsx";
import { useSavePosition } from "./useSavePosition.ts";
import { useWakeLock } from "./useWakeLock.ts";
import WordFrame from "./WordFrame.tsx";

interface Props {
  /** The text's sections, for the paused view. */
  sections: readonly Section[];
  /** `timeWords(splitText(sections), values)`, with the tuned values. */
  timing: Timing;
  /** The chapter list; empty for pasted text. */
  chapters: readonly Chapter[];
  /** The reading flow's parts (ADR 0013); empty when it's the whole text. */
  parts: readonly Part[];
  /** `readingFlow(timing.words, parts)`. */
  flow: Flow;
  /** Records the reading sessions from here on. */
  recorder: SessionRecorder;
  /** The book's reading sessions from before it was opened. */
  earlier: readonly ReadingSession[];
  /** The word to open at, from the saved position (#13). */
  start: number;
  /** Opens on the Finished card, for a book already finished. */
  startFinished: boolean;
  /** The default speed, which the book opens at (SPEC.md feature 6). */
  wpm: number;
  /**
   * Stores the word on screen, or the Finished card, and the reading session;
   * see `useSavePosition`.
   */
  onSave: (index: number, finished: boolean) => Promise<void>;
  /** Called once the save of the position has finished or failed. */
  onBack: () => void;
}

/**
 * The reader (SPEC.md feature 7): tap the frame to play or pause. Above it,
 * when paused, one row of buttons changes the speed (held, they keep changing
 * it) and one moves by a sentence; the keyboard does the same, also while
 * playing. Then the progress bar over the reading flow, and time left when
 * paused. The chapter's text shows below the frame when paused. After the
 * flow's last word, the Finished card. Chapters, beside Back, opens the
 * chapter list. Reading pauses when the page is hidden, and the screen stays
 * on while words play. The position and the reading session are saved as
 * `useSavePosition` says.
 */
export default function Reader({
  sections,
  timing,
  chapters,
  parts,
  flow,
  recorder,
  earlier,
  start,
  startFinished,
  wpm: startWpm,
  onSave,
  onBack,
}: Props) {
  const bounds = useMemo(
    () => chapterBounds(timing.words, chapters, parts),
    [timing, chapters, parts],
  );
  const entryWords = useMemo(
    () => chapters.map((chapter) => firstWordAt(timing.words, chapter)),
    [timing, chapters],
  );
  const controls = usePlayback({
    timing,
    flow,
    startWpm,
    start,
    startFinished,
    onEvent: recorder.record,
  });
  const {
    index,
    playing,
    finished,
    wpm,
    toggle,
    pause,
    back,
    forward,
    seek,
    moveTo,
    startOver,
    slower,
    faster,
  } = controls;
  useKeys(controls);
  useWakeLock(playing);
  const saveNow = useSavePosition(index, playing, finished, onSave);
  // Ends the reading session first, so the pause isn't counted as the reader's.
  const stop = useCallback(() => {
    recorder.record({ type: "leave" });
    pause();
  }, [recorder, pause]);
  // The library lists the books again after this, so it waits for the save.
  const leave = () => {
    stop();
    void saveNow().finally(onBack);
  };

  const texts = useMemo(
    () => chapterTexts(sections, timing.words),
    [sections, timing],
  );
  const table = useMemo(
    () => timeLeftTable(timing, wpm, flow, bounds.firstWords),
    [timing, wpm, flow, bounds],
  );
  const chapter = chapterAt(bounds, index);
  const shown = useMemo(
    () =>
      chapterText(texts, bounds.places[chapter]!, bounds.places[chapter + 1]),
    [texts, bounds, chapter],
  );
  const [listOpen, setListOpen] = useState(false);

  useEffect(() => {
    // Meant to cover the app going to the background, the screen locking and
    // the tab being hidden (not checked on devices: #10's device checks).
    // Reading never resumes on its own.
    const onChange = () => {
      if (document.visibilityState === "hidden") stop();
    };
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, [stop]);

  const word = timing.words[index];
  if (finished) {
    // The recorder's sessions have all ended here, so they no longer change.
    const totals = sessionTotals([...earlier, ...recorder.sessions()]);
    return (
      <main className="reader">
        <FinishedCard
          words={wordCount(sections, parts)}
          totals={totals}
          onBack={leave}
          onStartOver={startOver}
        />
      </main>
    );
  }
  const left = lookUpTimeLeft(table, index);
  const count = timing.words.length;
  return (
    <main className="reader">
      <nav className="reader-nav">
        <button type="button" className="back" onClick={leave}>
          Back
        </button>
        {chapters.length > 0 && (
          <button
            type="button"
            className="back"
            onClick={() => {
              pause();
              setListOpen(true);
            }}
          >
            Chapters
          </button>
        )}
      </nav>
      {listOpen && (
        <ChapterList
          chapters={chapters}
          current={entryAt(entryWords, index)}
          skipped={skippedEntries(flow, entryWords)}
          onPick={(entry) => {
            setListOpen(false);
            moveTo(Math.min(entryWords[entry]!, count - 1));
          }}
          onClose={() => setListOpen(false)}
        />
      )}
      {/* Hidden while playing, with its space kept (#69). */}
      <div
        className="controls"
        style={{ visibility: playing ? "hidden" : "visible" }}
      >
        <div className="control-row">
          <RepeatButton label="Slower" onStep={slower}>
            −
          </RepeatButton>
          <span className="control-label" role="status" data-testid="speed">
            {wpm} wpm
          </span>
          <RepeatButton label="Faster" onStep={faster}>
            +
          </RepeatButton>
        </div>
        <div className="control-row">
          <button type="button" aria-label="Previous sentence" onClick={back}>
            <Chevron direction="left" />
          </button>
          <span className="control-label" aria-hidden="true">
            sentence
          </span>
          <button type="button" aria-label="Next sentence" onClick={forward}>
            <Chevron direction="right" />
          </button>
        </div>
      </div>
      <div className="progress-row">
        <ProgressBar
          index={Math.min(
            flowOrdinal(flow, index),
            Math.max(flow.count - 1, 0),
          )}
          count={flow.count}
          disabled={playing}
          onSeek={seek}
        />
        {/* Hidden while playing: it takes attention from the words (#68). Its
            space stays, so nothing moves on play and pause (#69). */}
        <p
          className="time-left"
          style={{ visibility: playing ? "hidden" : "visible" }}
        >
          <span data-testid="chapter-left">{formatDuration(left.chapter)}</span>{" "}
          left in chapter ·{" "}
          <span data-testid="book-left">{formatDuration(left.book)}</span> left
          in book
        </p>
      </div>
      {word && <WordFrame word={word} playing={playing} onToggle={toggle} />}
      {!playing && word && (
        <PausedText
          paragraphs={shown.paragraphs}
          index={index}
          paragraph={shown.places.findIndex(
            (place) =>
              place.section === word.section &&
              place.paragraph === word.paragraph,
          )}
          onTap={moveTo}
        />
      )}
    </main>
  );
}

/**
 * Desktop keys: Space plays or pauses, ← and → move by a sentence, ↑ and ↓
 * change the speed, also with the progress bar focused. Keys with Alt, Ctrl
 * or Meta are left to the browser, and so are keys in text fields and in the
 * chapter list. On the Finished card the keys do nothing.
 */
function useKeys(controls: PlaybackControls): void {
  const { finished, toggle, back, forward, slower, faster } = controls;
  useEffect(() => {
    const actions: Record<string, () => void> = {
      " ": toggle,
      ArrowLeft: back,
      ArrowRight: forward,
      ArrowUp: faster,
      ArrowDown: slower,
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (finished) return;
      // The chapter list's own keys.
      if (event.target instanceof Element && event.target.closest("dialog")) {
        return;
      }
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target;
      if (
        (target instanceof HTMLInputElement && target.type !== "range") ||
        target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      const action = actions[event.key];
      if (!action) return;
      // Stops the page scrolling, and a focused button acting on Space too.
      event.preventDefault();
      if (event.key === " " && event.repeat) return;
      action();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [finished, toggle, back, forward, slower, faster]);
}

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <path
        d={direction === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
