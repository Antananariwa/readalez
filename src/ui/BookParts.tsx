// What a book's card and its details popup share (issue #101): the status
// label, the progress bar and the icons.

import type { BookStatus } from "../core/library.ts";
import { progressPercent } from "../core/position.ts";

const STATUS_NAMES: Record<BookStatus, string> = {
  unopened: "Not opened",
  reading: "Reading",
  finished: "Finished",
};

/** The status as a word, a colour and a shape, so none has to do alone. */
export function StatusLabel({ status }: { status: BookStatus }) {
  return (
    <span className="status-label">
      <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
        {status === "unopened" && (
          <circle cx="6" cy="6" r="4.5" {...stroke} strokeWidth="2" />
        )}
        {status === "reading" && (
          <>
            <circle cx="6" cy="6" r="4.5" {...stroke} strokeWidth="2" />
            <path d="M6 1.5a4.5 4.5 0 0 1 0 9z" fill="currentColor" />
          </>
        )}
        {status === "finished" && (
          <path d="M1.5 6.5 4.5 9.5 10.5 2.5" {...stroke} strokeWidth="2.4" />
        )}
      </svg>
      <span
        // Only a finished book's label says how far it's been read.
        data-testid={status === "finished" ? "book-progress" : undefined}
      >
        {STATUS_NAMES[status]}
      </span>
    </span>
  );
}

const stroke = { fill: "none", stroke: "currentColor" } as const;

/** The progress in large type, over a row of upright marks filled that far. */
export function BigPercent({ progress }: { progress: number }) {
  return (
    <span className="big-percent" data-testid="book-progress">
      {progressPercent(progress)}
      <span>%</span>
    </span>
  );
}

/**
 * How far a book has been read, as a row of upright marks: a line would look
 * like a card's edge. Hidden from screen readers: `BigPercent` says the same.
 */
export function ProgressMarks({ progress }: { progress: number }) {
  return (
    <span className="book-bar" data-testid="book-bar" aria-hidden="true">
      <span style={{ width: `${progressPercent(progress)}%` }} />
    </span>
  );
}

export function PlayIcon() {
  return (
    <svg viewBox="0 0 12 12" width="14" height="14" aria-hidden="true">
      <path d="M2.5 1v10l8.5-5z" fill="currentColor" />
    </svg>
  );
}

export function CheckIcon() {
  return (
    <svg className="big-check" viewBox="0 0 48 48" aria-hidden="true">
      <path d="M6 26 18 38 42 11" {...stroke} strokeWidth="7" />
    </svg>
  );
}
