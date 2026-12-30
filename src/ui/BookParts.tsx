// What the library's cards, group headings and details popup share (issue
// #101): the status in words, colour and shape, the progress and the icons.

import type { BookStatus } from "../core/library.ts";
import { progressPercent } from "../core/position.ts";
import type { SplitProgress } from "../core/text.ts";
import { STATUS_NAMES } from "./catalog.ts";

const stroke = { fill: "none", stroke: "currentColor" } as const;

/** An empty ring, a half-filled one or a check. */
export function StatusIcon({ status }: { status: BookStatus }) {
  return (
    <svg
      className="status-icon"
      viewBox="0 0 12 12"
      width="12"
      height="12"
      aria-hidden="true"
    >
      {status === "finished" ? (
        <path d="M1.5 6.5 4.5 9.5 10.5 2.5" {...stroke} strokeWidth="2.4" />
      ) : (
        <circle cx="6" cy="6" r="4.5" {...stroke} strokeWidth="2" />
      )}
      {status === "reading" && (
        <path d="M6 1.5a4.5 4.5 0 0 1 0 9z" fill="currentColor" />
      )}
    </svg>
  );
}

/** The status as a word, a colour and a shape, so none has to do alone. */
export function StatusLabel({ status }: { status: BookStatus }) {
  return (
    <span className="status-label">
      <StatusIcon status={status} />
      <span>{STATUS_NAMES[status]}</span>
    </span>
  );
}

/**
 * How far a book has been read, as a row of upright marks: a line would look
 * like a card's edge. Hidden from screen readers: the percentage beside it
 * says the same.
 */
export function ProgressMarks({ progress }: { progress: number }) {
  return (
    <span className="book-bar" data-testid="book-bar" aria-hidden="true">
      <span style={{ width: `${progressPercent(progress)}%` }} />
    </span>
  );
}

/** A built-in book's first open, which imports it (SPEC.md feature 3). */
export function Opening({
  title,
  progress,
}: {
  title: string;
  progress: SplitProgress;
}) {
  return (
    <div className="book-opening">
      <span>Opening…</span>
      <progress
        aria-label={`Opening ${title}`}
        value={progress.done}
        max={progress.total}
      />
    </div>
  );
}

export function PlayIcon() {
  return (
    <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
      <path d="M2.5 1v10l8.5-5z" fill="currentColor" />
    </svg>
  );
}
