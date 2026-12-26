// The Finished card (SPEC.md feature 7), after the last word.

import { averageSpeed, type SessionTotals } from "../core/readingSession.ts";
import { formatDuration } from "../core/timeLeft.ts";

interface Props {
  /** The reading flow's word count. */
  words: number;
  /** Over all the book's reading sessions. */
  totals: SessionTotals;
  onBack: () => void;
  onStartOver: () => void;
}

const count = new Intl.NumberFormat("en");

export default function FinishedCard({
  words,
  totals,
  onBack,
  onStartOver,
}: Props) {
  const speed = averageSpeed(totals);
  return (
    <section className="finished" aria-labelledby="finished-title">
      <h2 id="finished-title">Finished</h2>
      <p data-testid="word-count">
        {count.format(words)} {words === 1 ? "word" : "words"}
      </p>
      {/* A book finished before #20 has no sessions. */}
      {speed !== null && (
        <>
          <p>
            <span data-testid="reading-time">
              {formatDuration(totals.playingMs)}
            </span>{" "}
            total reading time
          </p>
          <p>
            <span data-testid="average-speed">{count.format(speed)} wpm</span>{" "}
            average speed
          </p>
        </>
      )}
      <div className="finished-actions">
        <button type="button" onClick={onBack}>
          Back to library
        </button>
        <button type="button" onClick={onStartOver}>
          Start over
        </button>
      </div>
    </section>
  );
}
